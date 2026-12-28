/**
 * @file src/content/packs/maritime/shipwrecks_and_sea_stacks/mar_blacksail_smuggler_cliff_vault.js
 * Wave 11B-3 Maritime Exploration Setpiece 4/4: `mar_blacksail_smuggler_cliff_vault`
 * (Blacksail Smuggler Cliff Vault / 黑帆走私者悬崖秘库)
 *
 * Sculpted at 0.05m micro-voxel pitch (6.20m x 5.20m tall x 4.80m deep):
 * - Dry coastal pebble shingle threshold running cleanly into an overhanging
 *   mossy dark coastal basalt sea-cliff rock arch with barnacles, draped kelp,
 *   stratified rock ledges, cliffside wind-bent scrub, and barred rear air vent
 *   (ZERO static water).
 * - Timber-shored sea-cave cavern archway built from salvaged oak bents, diagonal
 *   knee-braces, notched lintel & roof lagging wedged straight into rock overhang.
 * - Honest iron-banded vaulted plank double gate (`>= 1.20m` clear opening) swung
 *   wide ajar inward so players see the crimson-lit treasure cavern right away.
 * - Projecting oak rope-hoist jib beam with iron pulley sheave & taut rope tied
 *   solidly down to a grounded cargo crate resting on the dry shingle.
 * - Stacked bulged oak rum kegs (upright tapped keg + horizontal chock barrels),
 *   overflowing gilded iron-banded treasure chest with jewel glint, and twin
 *   glowing crimson warning lanterns (`emissive_rune`) in brass/iron glass cages.
 *
 * Strict hygiene: zero three imports, canonical semantic materials only, zero static
 * fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mar_blacksail_smuggler_cliff_vault';
export const VOXEL_SIZE = 0.05;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'black_sail_brotherhood';

const DIM_X = 132;
const DIM_Y = 112;
const DIM_Z = 104;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte, zero fluids)
export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'soil',
  'foliage',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '黑帆走私者悬崖秘库',
  nameEn: 'Blacksail Smuggler Cliff Vault',
  lore: '隐藏在覆满海苔的玄武岩海蚀悬崖下的黑帆走私秘库，洞口以沉船橡木梁支撑并悬有吊货滑轮，敞开的铁箍拱门内堆叠着朗姆酒桶与满溢的镀金宝箱，猩红警戒灯笼在岩影间幽幽闪烁。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'smuggler_vault',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 1,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'vaulted_cavern_arch',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'shipwrecks_and_sea_stacks',
    'smuggler_vault',
    'sea_cave',
    'treasure_site',
    'coastal_saltmarsh_harbor',
    'black_sail_brotherhood',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_vault_gate',
    role: 'enter',
    portId: 'vault_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.3, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.1 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_vault_hoard',
    role: 'interact',
    portId: 'treasure_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.35, z: 0.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.35, z: -0.35 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.15, y: 0.35, z: 0.35 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'vault_gate', kind: 'control', socket: 'sock_vault_gate', at: Object.freeze([0.0, 0.3, 0.75]) }),
    Object.freeze({ id: 'treasure_chest', kind: 'clue', socket: 'sock_vault_hoard', at: Object.freeze([0.15, 0.35, -0.35]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_shingle_cave_threshold`,
    minX: -3.05,
    maxX: 3.05,
    minZ: 0.7,
    maxZ: 2.35,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_vault_interior_stone_floor`,
    minX: -1.35,
    maxX: 1.35,
    minZ: -1.1,
    maxZ: 0.8,
    topY: 0.3,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_side_cargo_landing`,
    minX: 1.15,
    maxX: 2.7,
    minZ: 0.4,
    maxZ: 2.1,
    topY: 0.25,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_cliff_overhang_moss_crown`,
    minX: -2.4,
    maxX: 2.4,
    minZ: -1.9,
    maxZ: 0.4,
    topY: 4.85,
    bottomY: 3.7,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'foliage',
  }),
]);

function hash3(x, y, z, seed = 179) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function drawThickBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.5);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.18) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (g.inBounds(px, py, pz)) {
              g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
            }
          }
        }
      }
    }
  }
}

function createPalettes() {
  return {
    basaltWet: paint('ashlar', 0x262c32, { courseH: 5, blockW: 9, mortar: true, variance: 0.12 }),
    basaltMid: paint('ashlar', 0x454d55, { courseH: 5, blockW: 10, mortar: true, variance: 0.13 }),
    basaltSun: paint('ashlar', 0x676f75, { courseH: 5, blockW: 10, mortar: true, variance: 0.12 }),
    flagstone: paint('ashlar', 0x797d7e, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.10 }),
    barnacle: paint('ashlar', 0xc2bcaa, { courseH: 2, blockW: 4, mortar: false, variance: 0.10 }),
    shingleDry: paint('plaster', 0xb3a58c, { plane: 'xz', variance: 0.11 }),
    shingleWet: paint('ashlar', 0x4f5453, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.12 }),
    soil: paint('plaster', 0x4b3a2c, { variance: 0.12 }),
    mossDark: paint('fur', 0x274f2d, { variance: 0.13 }),
    mossMid: paint('fur', 0x4a7b3f, { variance: 0.13 }),
    mossSun: paint('fur', 0x6ea050, { variance: 0.12 }),
    kelp: paint('fur', 0x2c5230, { variance: 0.12 }),
    oak: paint('timber', 0x61432a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.12 }),
    oakDark: paint('timber', 0x3b271a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.11 }),
    oakWeathered: paint('timber', 0x766451, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.12 }),
    oakEnd: paint('endgrain', 0x9b7950, { variance: 0.12 }),
    iron: paint('metal', 0x373d45, { variance: 0.10 }),
    gold: paint('metal', 0xd6a43c, { variance: 0.09 }),
    goldBright: paint('metal', 0xecc25c, { variance: 0.08 }),
    rope: paint('thatch', 0xb39562, { variance: 0.12 }),
    glass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe59d9d : 0xb86666,
    crimsonGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff4640 : 0xff8c66,
    relicGlow: (x, y, z) => ((x + y) & 1) === 0 ? 0xffdf78 : 0x56ebd2,
  };
}

function drawRumKeg(g, cx, baseY, cz, h, r, oakFn, ironFn, brassFn, withTap = false) {
  for (let y = baseY; y <= baseY + h; y += 1) {
    const t = (y - baseY) / Math.max(1, h);
    const bulge = r + Math.sin(t * Math.PI) * 0.9;
    const isHoop = y === baseY + 1 || y === baseY + h - 1 || y === baseY + Math.floor(h * 0.5);
    for (let dz = -Math.ceil(bulge); dz <= Math.ceil(bulge); dz += 1) {
      for (let dx = -Math.ceil(bulge); dx <= Math.ceil(bulge); dx += 1) {
        if (Math.hypot(dx, dz) <= bulge) {
          g.set(cx + dx, y, cz + dz, isHoop ? ironFn(cx + dx, y, cz + dz) : oakFn(cx + dx, y, cz + dz), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  if (withTap) {
    g.box(cx - 1, baseY + 3, cz + Math.ceil(r), cx + 1, baseY + 4, cz + Math.ceil(r) + 2, brassFn, 'brass');
  }
}

function drawHorizontalKeg(g, cx, cy, cz, len, r, oakFn, ironFn) {
  const halfL = Math.floor(len * 0.5);
  for (let dx = -halfL; dx <= halfL; dx += 1) {
    const t = (dx + halfL) / Math.max(1, len);
    const bulge = r + Math.sin(t * Math.PI) * 0.85;
    const isHoop = dx === -halfL + 1 || dx === halfL - 1 || dx === 0;
    for (let dz = -Math.ceil(bulge); dz <= Math.ceil(bulge); dz += 1) {
      for (let dy = -Math.ceil(bulge); dy <= Math.ceil(bulge); dy += 1) {
        if (Math.hypot(dy, dz) <= bulge) {
          g.set(cx + dx, cy + dy, cz + dz, isHoop ? ironFn(cx + dx, cy + dy, cz + dz) : oakFn(cx + dx, cy + dy, cz + dz), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const CX = 66;

  // 1. Dry shingle sea-cave approach bed (exact X: 4..127 = 6.20m, Z: 4..99 = 4.80m)
  for (let z = 4; z <= 99; z += 1) {
    for (let x = 4; x <= 127; x += 1) {
      const nx = (x - 65.5) / 62.0;
      const nz = (z - 51.5) / 48.0;
      const lobe = Math.sin(Math.atan2(nz, nx) * 3.0 - 0.3) * 0.05;
      if (Math.hypot(nx, nz) > 1.02 + lobe) continue;
      const inCave = z <= 64 && Math.abs(x - CX) <= 30;
      const topY = inCave ? 5 : Math.round(Math.max(2, 3.8 + Math.sin(x * 0.14) * 0.9 + Math.cos(z * 0.12) * 0.8));
      for (let y = 0; y <= topY; y += 1) {
        if (inCave && y >= 4) {
          g.set(x, y, z, pal.flagstone(x, y, z), 'stone');
        } else {
          const wet = z > 78 && y <= 2;
          const p = hash3(x >> 1, y, z >> 1, 21);
          g.set(
            x, y, z,
            wet ? pal.shingleWet(x, y, z) : p > 0.72 ? pal.shingleWet(x, y, z) : pal.shingleDry(x, y, z),
            p > 0.65 || wet ? 'stone' : 'sand'
          );
        }
      }
    }
  }
  // Grounded outer perimeter boulder anchors for exact 6.20m x 4.80m footprint (X: 4..127, Z: 4..99)
  for (const [ax, az, rx, ry, rz] of [
    [10, 50, 6.2, 5.2, 6.0], [121, 50, 6.2, 5.2, 6.0],
    [66, 9, 7.0, 4.5, 5.8], [66, 94, 6.8, 3.0, 5.5],
  ]) {
    for (let y = 0; y <= Math.ceil(ry); y += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const px = ax + dx;
          const pz = az + dz;
          if (px < 4 || px > 127 || pz < 4 || pz > 99) continue;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 + (y / ry) ** 2 <= 1.05) {
            g.set(px, y, pz, y <= 2 ? pal.basaltWet(px, y, pz) : pal.basaltMid(px, y, pz), 'stone');
          }
        }
      }
    }
  }
  // Stepped rear basalt buttresses & mossy talus boulders so BACK 3/4 reads organic & dramatic
  const rearButtresses = [
    [28, 12, 16, 48, 11], [98, 12, 17, 44, 11], [48, 10, 12, 26, 9], [84, 10, 12, 24, 9],
  ];
  for (const [bx, bz, rx, ry, rz] of rearButtresses) {
    for (let y = 0; y <= ry; y += 1) {
      const t = y / ry;
      const erx = rx * (1 - t * 0.45);
      const erz = rz * (1 - t * 0.55);
      for (let dz = -Math.ceil(erz); dz <= Math.ceil(erz); dz += 1) {
        for (let dx = -Math.ceil(erx); dx <= Math.ceil(erx); dx += 1) {
          const px = bx + dx;
          const pz = bz + dz;
          if (px < 6 || px > 125 || pz < 4 || pz > 28) continue;
          const rib = Math.sin(px * 0.25 + y * 0.08) * 0.14;
          if ((dx / erx) ** 2 + (dz / erz) ** 2 + rib <= 1.0) {
            const isMossCap = y >= ry - 4 && hash3(px >> 1, y, pz >> 1, 79) > 0.35;
            g.set(
              px, y, pz,
              isMossCap ? pal.mossMid(px, y, pz) : y <= 14 ? pal.basaltWet(px, y, pz) : pal.basaltMid(px, y, pz),
              isMossCap ? 'foliage' : 'stone'
            );
          }
        }
      }
    }
  }

  // 2. Stratified Overhanging Dark Basalt Sea-Cliff Mass with Lush Moss Crown (Y = 0..103 = 5.20m!)
  for (let y = 1; y <= 103; y += 1) {
    for (let z = 6; z <= 86; z += 1) {
      for (let x = 8; x <= 124; x += 1) {
        const dx = x - CX;
        // Overhanging cliff brow pushes forward toward +Z between y = 58..92!
        const overhang = y >= 54 ? Math.sin(Math.min(1, (y - 54) / 36) * Math.PI * 0.85) * 18.0 : 0.0;
        const baseZFront = 63.0 + overhang;
        const taperX = y > 68 ? (y - 68) * 0.42 : 0.0;
        const rib = Math.sin(x * 0.21 + y * 0.04) * 2.2 + Math.cos(z * 0.23 - y * 0.03) * 1.8;
        const strata = Math.sin(y * 0.19) * 1.5;
        const maxHalfX = 56.0 - taperX + rib * 0.8 + strata * 0.6;
        const maxZBack = 11.0 + Math.max(0, (y - 64) * 0.35) - strata * 0.5;

        // Taper cliff silhouette organically in top-down plan
        const normX = Math.abs(dx) / Math.max(12, maxHalfX);
        const cornerCurve = normX * normX * 14.0;
        if (Math.abs(dx) > maxHalfX) continue;
        if (z < maxZBack + cornerCurve * 0.45 || z > baseZFront - cornerCurve + rib) continue;

        // Top crown dome peaking at y = 96..103
        const crownH = 97.5 - normX * normX * 22.0 + Math.sin(x * 0.11 + z * 0.1) * 2.4 - Math.max(0, (z - 62) * 0.35);
        if (y > crownH + 5.0) continue;

        // Carve vaulted interior sea-cave chamber & mouth opening along +Z (clear inside >= 28x48!)
        const caveHalfW = 24.5;
        const caveTopY = 53.0;
        const inCaveZ = z >= 23 && z <= 86;
        if (inCaveZ && y >= 5) {
          const archMetric = (dx / caveHalfW) ** 2 + Math.max(0, (y - 28) / (caveTopY - 28)) ** 2;
          if (y <= 28 && Math.abs(dx) <= caveHalfW) continue;
          if (y > 28 && archMetric <= 1.0) continue;
        }

        // Lush overhanging moss & cliff soil cap
        if (y > crownH - 1.5 && y <= crownH + 3.2) {
          const m = hash3(x >> 1, y, z >> 1, 53);
          const col = m > 0.65 ? pal.mossSun(x, y, z) : m > 0.25 ? pal.mossMid(x, y, z) : pal.mossDark(x, y, z);
          g.set(x, y, z, col, 'foliage');
          // Draping moss tendrils spilling off overhanging rock lip
          if (z >= baseZFront - cornerCurve - 4 && hash3(x >> 1, 1, z >> 1, 67) > 0.42) {
            const drop = 3 + Math.floor(hash3(x, 4, z, 71) * 5);
            for (let d = 1; d <= drop; d += 1) {
              if (g.inBounds(x, y - d, z)) g.set(x, y - d, z, pal.mossDark(x, y - d, z), 'foliage');
            }
          }
          continue;
        }
        if (y > crownH - 4.0 && y <= crownH - 1.5) {
          g.set(x, y, z, pal.soil(x, y, z), 'soil');
          continue;
        }
        if (y > crownH - 1.5) continue;

        let col;
        let mat = 'stone';
        if (y <= 14) {
          col = lerpColorHex(pal.basaltWet(x, y, z), pal.basaltMid(x, y, z), y / 14);
          const outer = z >= baseZFront - cornerCurve - 2 || z <= maxZBack + cornerCurve + 2 || Math.abs(dx) >= maxHalfX - 2;
          if (outer && y >= 2 && y <= 11) {
            const bio = hash3(x >> 1, y, z >> 1, 97);
            if (bio > 0.80 && y <= 9) {
              col = pal.kelp(x, y, z);
              mat = 'foliage';
            } else if (bio < 0.2 && y >= 3) {
              col = pal.barnacle(x, y, z);
              mat = 'ashlar';
            }
          }
        } else {
          col = lerpColorHex(pal.basaltMid(x, y, z), pal.basaltSun(x, y, z), Math.min(1, (y - 14) / 72));
          if (Math.abs(y % 10) <= 1 && Math.abs(rib) > 0.8) mat = 'ashlar';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Rear cliff iron-barred drainage / ventilation grate shaft so rear 3/4 looks rich & bespoke
  g.clearBox(CX - 6, 30, 6, CX + 6, 44, 24);
  g.box(CX - 8, 28, 12, CX + 8, 30, 17, pal.basaltMid, 'ashlar');
  g.box(CX - 8, 44, 12, CX + 8, 46, 17, pal.basaltMid, 'ashlar');
  for (let bx = CX - 4; bx <= CX + 4; bx += 4) {
    drawThickBeam(g, [bx, 29, 14], [bx, 45, 14], 0.9, 0.9, pal.iron, 'iron');
  }
  drawThickBeam(g, [CX - 6, 37, 14], [CX + 6, 37, 14], 0.9, 0.9, pal.iron, 'iron');

  // 3. Timber-Shored Sea-Cave Portal Bents & Lagging (front framing z = 63..69)
  const pX0 = CX - 19; // 47
  const pX1 = CX + 19; // 85
  // Note: clear inner gate opening between x = 52..80 (29 vox = 1.45m >= 1.00m wide!)
  // Rear interior timber shoring rib bents inside vault
  for (const bz of [34, 49, 64]) {
    const postHalf = bz === 64 ? 19 : 21;
    // Left & right stout 5x5 oak shoring posts
    g.box(CX - postHalf - 2, 4, bz - 2, CX - postHalf + 2, 48, bz + 2, pal.oakDark, 'timber');
    g.box(CX + postHalf - 2, 4, bz - 2, CX + postHalf + 2, 48, bz + 2, pal.oakDark, 'timber');
    // Massive notched header lintel beam wedged into cave arch rock
    g.box(CX - postHalf - 3, 46, bz - 2, CX + postHalf + 3, 51, bz + 2, pal.oakDark, 'timber');
    // Diagonal timber knee-braces high in the upper corners (leaving x = 54..78, y = 6..44 100% clear!)
    drawThickBeam(g, [CX - postHalf + 1, 41, bz], [CX - postHalf + 6, 47, bz], 1.25, 1.2, pal.oak, 'timber');
    drawThickBeam(g, [CX + postHalf - 1, 41, bz], [CX + postHalf - 6, 47, bz], 1.25, 1.2, pal.oak, 'timber');
    // Iron gusset plates at joints
    g.box(CX - postHalf - 2, 45, bz + 2, CX - postHalf + 3, 50, bz + 3, pal.iron, 'iron');
    g.box(CX + postHalf - 3, 45, bz + 2, CX + postHalf + 2, 50, bz + 3, pal.iron, 'iron');
  }
  // Overhead timber lagging boards spanning portal bents
  for (let x = CX - 18; x <= CX + 18; x += 6) {
    g.box(x, 51, 33, x + 3, 54, 67, pal.oakWeathered, 'timber');
  }
  // Dressed stone voussoir threshold plinth under portal
  g.box(pX0 - 4, 3, 62, pX1 + 4, 5, 69, pal.flagstone, 'ashlar');

  // 4. Iron-Banded Vaulted Plank Double Gate swung wide AJAR inward (center 52..80 wide open!)
  // Left leaf swung sharply inward along -X inner wall (z = 47..63)
  g.box(50, 6, 47, 52, 46, 63, pal.oak, 'timber');
  for (const hy of [14, 27, 40]) {
    g.box(52, hy, 47, 53, hy + 2, 63, pal.iron, 'iron');
    g.box(52, hy, 50, 54, hy + 2, 51, pal.brass, 'brass');
  }
  // Right leaf swung outward/ajar slightly on +X flank (z = 47..63)
  g.box(80, 6, 47, 82, 46, 63, pal.oak, 'timber');
  for (const hy of [14, 27, 40]) {
    g.box(79, hy, 47, 80, hy + 2, 63, pal.iron, 'iron');
    g.box(78, hy, 50, 80, hy + 2, 51, pal.brass, 'brass');
  }

  // 5. Projecting Rope-Hoist Jib Beam, Pulley Sheave & Grounded Cargo Crate Sling
  const jbZ0 = 56;
  const jbZ1 = 87;
  drawThickBeam(g, [CX, 57, jbZ0], [CX, 57, jbZ1], 2.0, 1.8, pal.oakDark, 'timber');
  drawThickBeam(g, [CX, 48, 63], [CX, 57, 79], 1.45, 1.4, pal.oak, 'timber');
  // Iron tie bracket capping jib tip
  g.box(CX - 2, 55, jbZ1 - 2, CX + 2, 59, jbZ1 + 1, pal.iron, 'iron');
  // Chunky hanging pulley block sheave
  g.box(CX - 2, 50, jbZ1 - 2, CX + 2, 55, jbZ1 + 1, pal.iron, 'iron');
  // Taut 2-vox hemp rope dropping right down onto a grounded cargo crate slightly off-center (+X=76? keep clear gate!)
  // Wait: place hoist jib over right-of-center cargo landing (x=88) so main vault doorway stays 100% unobstructed!
  g.clearBox(CX - 2, 48, 76, CX + 2, 59, 88);
  g.clearBox(CX - 2, 48, jbZ0, CX + 2, 59, 88);
  const hjX = 88;
  drawThickBeam(g, [hjX, 55, 58], [hjX, 55, 86], 1.9, 1.7, pal.oakDark, 'timber');
  drawThickBeam(g, [hjX, 46, 64], [hjX, 55, 79], 1.4, 1.35, pal.oak, 'timber');
  g.box(hjX - 2, 53, 83, hjX + 2, 57, 87, pal.iron, 'iron');
  g.box(hjX - 2, 48, 83, hjX + 2, 53, 86, pal.iron, 'iron');
  // Grounded slung wooden cargo crate resting cleanly on dry shingle beneath pulley
  g.box(hjX - 6, 3, 78, hjX + 6, 15, 90, pal.oak, 'timber');
  g.box(hjX - 6, 3, 78, hjX + 6, 5, 90, pal.oakDark, 'timber');
  g.box(hjX - 6, 13, 78, hjX + 6, 15, 90, pal.oakDark, 'timber');
  // Crate iron strapping & taut hoist rope linking crate sling solidly to pulley (zero floating voxels!)
  drawThickBeam(g, [hjX, 15, 84], [hjX, 51, 84], 1.0, 1.0, pal.rope, 'fabric');
  drawThickBeam(g, [hjX - 5, 14, 80], [hjX, 22, 84], 0.9, 0.9, pal.rope, 'fabric');
  drawThickBeam(g, [hjX + 5, 14, 88], [hjX, 22, 84], 0.9, 0.9, pal.rope, 'fabric');

  // 6. Smuggler's Rum Keg Stash & Overflowing Gilded Treasure Chest
  // Upright tapped rum keg + flanking smaller kegs on -X portal side
  drawRumKeg(g, 38, 4, 77, 13, 4.6, pal.oak, pal.iron, pal.gold, true);
  drawRumKeg(g, 28, 4, 73, 11, 4.0, pal.oakWeathered, pal.iron, pal.gold, false);
  // Two horizontal rum barrels stacked in timber chock cradle inside left vault corner
  g.box(43, 5, 36, 57, 7, 46, pal.oakDark, 'timber');
  drawHorizontalKeg(g, 50, 11, 41, 13, 4.2, pal.oak, pal.iron);
  drawHorizontalKeg(g, 50, 20, 41, 11, 3.8, pal.oakWeathered, pal.iron);
  // Extra keg pair tucked on +X interior wall
  drawRumKeg(g, 88, 5, 36, 12, 4.2, pal.oak, pal.iron, pal.gold, false);
  drawRumKeg(g, 99, 4, 74, 12, 4.2, pal.oak, pal.iron, pal.gold, true);

  // Overflowing gilded treasure chest gleaming right inside the open ajar vault doorway!
  const tcX = 68;
  const tcZ = 42;
  g.box(tcX - 7, 5, tcZ - 5, tcX + 7, 14, tcZ + 5, pal.oakDark, 'timber');
  // Gilded brass banding & lockplate
  for (const bx of [tcX - 7, tcX - 3, tcX + 3, tcX + 7]) {
    g.box(bx, 5, tcZ - 5, bx, 14, tcZ + 5, pal.gold, 'brass');
  }
  g.box(tcX - 7, 5, tcZ - 5, tcX + 7, 6, tcZ + 5, pal.gold, 'brass');
  g.box(tcX - 7, 13, tcZ - 5, tcX + 7, 14, tcZ + 5, pal.goldBright, 'brass');
  g.box(tcX - 1, 10, tcZ + 5, tcX + 1, 13, tcZ + 6, pal.goldBright, 'brass');
  // Heaped gleaming gold coins & bright relic jewel mound inside chest!
  g.box(tcX - 5, 13, tcZ - 3, tcX + 5, 16, tcZ + 3, pal.goldBright, 'brass');
  g.box(tcX - 3, 16, tcZ - 2, tcX + 3, 18, tcZ + 2, pal.goldBright, 'brass');
  g.box(tcX - 1, 17, tcZ - 1, tcX + 1, 19, tcZ + 1, pal.relicGlow, 'emissive_rune');
  // Open arched lid tipped back toward -Z cave wall
  for (let t = 0; t <= 9; t += 1) {
    const ly = 14 + t;
    const lz = tcZ - 5 - Math.round(Math.sin((t / 9) * Math.PI * 0.5) * 3.5);
    g.box(tcX - 7, ly, lz, tcX + 7, ly, lz + 1, (t === 0 || t === 9) ? pal.gold : pal.oak, (t === 0 || t === 9) ? 'brass' : 'timber');
  }
  // Spilled gold coin clusters on stone vault floor in front of chest
  for (const [gx, gz] of [[62, 50], [66, 51], [72, 49], [75, 50], [69, 48]]) {
    g.ellipsoid(gx, 6, gz, 1.8, 1.1, 1.8, pal.goldBright, 'brass');
  }

  // 7. Twin Glowing Crimson Warning Lanterns (`emissive_rune` inside `glass` cages!)
  // Outside portal warning lantern on curved forged-iron arm (-X post, z=66 -> 74)
  drawThickBeam(g, [47, 42, 65], [47, 42, 74], 1.15, 1.0, pal.iron, 'iron');
  drawThickBeam(g, [47, 36, 65], [47, 41, 72], 0.9, 0.9, pal.iron, 'iron');
  drawThickBeam(g, [47, 41, 74], [47, 37, 74], 0.95, 0.95, pal.iron, 'iron');
  g.box(44, 36, 71, 50, 37, 77, pal.iron, 'iron');
  g.box(45, 29, 72, 49, 35, 76, pal.glass, 'glass');
  g.box(46, 30, 73, 48, 34, 75, pal.crimsonGlow, 'emissive_rune');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(47 + ox, 29, 74 + oz, 47 + ox, 36, 74 + oz, pal.iron, 'iron');
  }
  g.box(44, 28, 71, 50, 29, 77, pal.gold, 'brass');

  // Second crimson warning lantern hung inside vault arch right above treasure hoard
  drawThickBeam(g, [CX, 49, 49], [CX, 41, 49], 1.0, 1.0, pal.iron, 'iron');
  g.box(CX - 3, 40, 46, CX + 3, 41, 52, pal.iron, 'iron');
  g.box(CX - 2, 34, 47, CX + 2, 39, 51, pal.glass, 'glass');
  g.box(CX - 1, 35, 48, CX + 1, 38, 50, pal.crimsonGlow, 'emissive_rune');
  g.box(CX - 3, 33, 46, CX + 3, 34, 52, pal.gold, 'brass');

  // 8. Multi-tier gnarled wind-bent coastal cliff shrub crowning overhanging basalt brow (max Y = 103 -> 5.20m)
  drawThickBeam(g, [50, 90, 40], [45, 96, 43], 1.8, 1.2, pal.oakDark, 'timber');
  drawThickBeam(g, [45, 95, 43], [38, 99, 45], 1.2, 0.9, pal.oakWeathered, 'timber');
  drawThickBeam(g, [45, 95, 43], [52, 99, 41], 1.1, 0.9, pal.oakWeathered, 'timber');
  for (const [cx, cy, cz, rx, ry, rz] of [
    [38, 99, 45, 5.2, 3.6, 5.0],
    [45, 100, 42, 4.8, 3.2, 4.6],
    [52, 99, 41, 4.5, 3.0, 4.2],
    [82, 95, 44, 6.2, 3.8, 5.4],
  ]) {
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
          const py = cy + dy;
          if (py > 103) continue;
          if (d <= 0.88 + hash3(cx + dx, py, cz + dz, 41) * 0.25) {
            const col = dy > 1 ? pal.mossSun(cx + dx, py, cz + dz) : dy > -1 ? pal.mossMid(cx + dx, py, cz + dz) : pal.mossDark(cx + dx, py, cz + dz);
            g.set(cx + dx, py, cz + dz, col, 'foliage');
          }
        }
      }
    }
  }
  drawThickBeam(g, [82, 87, 44], [82, 95, 44], 1.6, 1.2, pal.oakDark, 'timber');
  // Small tattered crimson Black-Sail pennant hanging off left hoist-side portal corner
  const crimsonPennant = paint('silk', 0x8e2620, { variance: 0.10 });
  for (let r = 0; r < 11; r += 1) {
    const sw = r > 7 ? 1 : 0;
    g.box(46 + sw, 47 - r, 67, 47 + sw, 47 - r, 68, r % 4 === 0 ? pal.gold : crimsonPennant, r % 4 === 0 ? 'brass' : 'fabric');
  }

  const pruned = g.pruneFloatingVoxels({ policy: 'ground' });
  const lod1Pruned = g.downsample(2).pruneFloatingVoxels({ policy: 'ground' }).pruned;
  g._lastPrunedCount = pruned.pruned;
  g._lastLod1PrunedCount = lod1Pruned;
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: {
      ...meshed.stats,
      prunedFloatingVoxels: g._lastPrunedCount ?? 0,
      lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
    },
    voxelGrid: g,
  };
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    atomicSpec,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    fluidSources,
    forbidStaticWater: true,
    groundOffsetY: 0,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: g._lastPrunedCount ?? 0,
    lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
  });
  handle.prunedFloatingVoxels = g._lastPrunedCount ?? 0;
  if (handle.object3D?.userData) {
    handle.object3D.userData.biomeId = BIOME_ID;
    handle.object3D.userData.polityId = POLITY_ID;
    handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    handle.object3D.userData.fluidContainers = fluidContainers;
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.prunedFloatingVoxels = g._lastPrunedCount ?? 0;
  }
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  return buildVisual(ctx);
}

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  SURFACE_SPANS,
  build,
  buildVisual,
  buildAtomicBuffers,
});
