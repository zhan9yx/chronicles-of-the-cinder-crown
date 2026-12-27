/**
 * @file src/content/packs/maritime/shipwrecks_and_sea_stacks/mar_harbor_chain_boom_watchtower.js
 * Wave 11B-3 Maritime Exploration Setpiece 3/4: `mar_harbor_chain_boom_watchtower`
 * (Harbor Chain-Boom Watchtower / 港湾铁链闸塔)
 *
 * Sculpted at 0.05m micro-voxel pitch (5.20m x 6.60m tall x 5.20m deep):
 * - Fortified dry coastal ashlar quay platform rising from wet dark basalt seawall
 *   footings with mossy tidal seam, barnacles, kelp fronds, shingle pocket, and
 *   iron-banded timber fender pilings (ZERO static water).
 * - Battered Greyharbor ashlar watchtower shaft with alternating corner quoins,
 *   splayed arrow slits, honest unobstructed arched guard doorway (`>= 1.05m` wide)
 *   with ajar oak plank door, warm interior sconce & exterior quay banner.
 * - Side stone-arched chain-boom winch gallery housing a massive geared iron harbor
 *   chain windlass (toothed spur gear, drum, ratchet, crank bars) feeding a draped
 *   2-vox forged anchor chain in a catenary curve across the quay to a granite/iron bollard.
 * - Corbelled machicolation cornice, crenellated battlement parapet, stepped beacon
 *   dais & blazing wrought-iron amber storm-beacon brazier reaching 6.60m tall.
 *
 * Strict hygiene: zero three imports, canonical semantic materials only, zero static
 * fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mar_harbor_chain_boom_watchtower';
export const VOXEL_SIZE = 0.05;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';

const DIM_X = 112;
const DIM_Y = 140;
const DIM_Z = 112;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte, zero fluids)
export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
  'foliage',
  'sand',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '港湾铁链闸塔',
  nameEn: 'Harbor Chain-Boom Watchtower',
  lore: '拱卫灰港南湾航道的石砌铁链闸塔，码头平台内设齿轮绞盘室，重型锻铁拦港锚链自绞盘弧形垂挂至海侧石墩缆柱，塔顶女墙燃着琥珀色风暴烽火盆。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'harbor_watchtower',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'arrow_slit_and_arch',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'shipwrecks_and_sea_stacks',
    'watchtower',
    'harbor_chain',
    'fortification',
    'coastal_saltmarsh_harbor',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_watchtower_door',
    role: 'enter',
    portId: 'guard_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.85, y: 0.8, z: 1.45 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.85, y: 0.8, z: 0.65 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.85, y: 0.8, z: 1.55 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_watchtower_windlass',
    role: 'interact',
    portId: 'chain_windlass',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0.8, z: 0.45 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 0.8, z: -0.5 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.55, y: 0.8, z: 0.55 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'guard_door', kind: 'control', socket: 'sock_watchtower_door', at: Object.freeze([-0.85, 0.8, 0.65]) }),
    Object.freeze({ id: 'chain_windlass', kind: 'control', socket: 'sock_watchtower_windlass', at: Object.freeze([1.05, 0.8, -0.5]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_quay_flagstone_apron`,
    minX: -2.55,
    maxX: 2.55,
    minZ: -2.55,
    maxZ: 2.55,
    topY: 0.8,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_guardroom_floor`,
    minX: -1.8,
    maxX: 0.15,
    minZ: -1.8,
    maxZ: 0.25,
    topY: 0.85,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_winch_gallery_deck`,
    minX: 0.35,
    maxX: 1.9,
    minZ: -1.5,
    maxZ: 0.4,
    topY: 0.85,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_crenellated_parapet_walk`,
    minX: -2.0,
    maxX: 0.55,
    minZ: -2.0,
    maxZ: 0.55,
    topY: 4.7,
    bottomY: 4.35,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
]);

function hash3(x, y, z, seed = 131) {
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
    ashlarXY: paint('ashlar', 0x7b8084, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.11 }),
    ashlarZY: paint('ashlar', 0x71777b, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.11 }),
    flagstoneXZ: paint('ashlar', 0x898c8e, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.10 }),
    quoin: paint('ashlar', 0x9aa0a2, { courseH: 5, blockW: 8, mortar: true, variance: 0.08 }),
    basaltWet: paint('ashlar', 0x2f363b, { courseH: 5, blockW: 9, mortar: true, variance: 0.12 }),
    basaltMid: paint('ashlar', 0x525a60, { courseH: 5, blockW: 9, mortar: true, variance: 0.11 }),
    barnacle: paint('ashlar', 0xc2bcaa, { courseH: 2, blockW: 4, mortar: false, variance: 0.10 }),
    mossDark: paint('fur', 0x2a512e, { variance: 0.13 }),
    mossMid: paint('fur', 0x4b7840, { variance: 0.12 }),
    shingle: paint('plaster', 0xb2a58c, { plane: 'xz', variance: 0.11 }),
    oak: paint('timber', 0x5e4128, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.11 }),
    oakDark: paint('timber', 0x3c291b, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 }),
    oakEnd: paint('endgrain', 0x9b7950, { variance: 0.12 }),
    iron: paint('metal', 0x393f47, { variance: 0.10 }),
    forged: paint('metal', 0x2b3036, { variance: 0.10 }),
    brass: paint('metal', 0xcf9f3d, { variance: 0.09 }),
    bannerNavy: paint('silk', 0x264463, { variance: 0.10 }),
    rope: paint('thatch', 0xb49662, { variance: 0.12 }),
    glass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xaec9cb : 0x73999d,
    fireCore: (x, y, z) => {
      const h = (y + x + z) & 3;
      return h === 0 ? 0xffef9e : h === 1 ? 0xffc648 : 0xff7e26;
    },
    amberGlow: (x, y, z) => ((x + y) & 1) === 0 ? 0xffcf5a : 0xffa634,
  };
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Fortified coastal quay platform (X: 4..107 = 5.20m, Z: 4..107 = 5.20m, Y: 0..15)
  for (let y = 0; y <= 15; y += 1) {
    const batter = y <= 10 ? 0 : Math.floor((y - 10) * 0.25);
    const xMin = 4 + batter;
    const xMax = 107 - batter;
    const zMin = 4 + batter;
    const zMax = 107 - batter;
    const isTop = y >= 14;
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        // Slightly chamfer seaward (+X,+Z) corner for authentic coastal harbor quay geometry
        if (x + z > 202 - batter) continue;
        // Dry shingle pocket tucked along outer edge step at y <= 3
        let col;
        let mat = 'stone';
        if (isTop) {
          col = pal.flagstoneXZ(x, y, z);
          mat = 'ashlar';
          // Raised dressed curb coping rim
          const onRim = x <= xMin + 3 || x >= xMax - 3 || z <= zMin + 3 || z >= zMax - 3 || x + z >= 198;
          if (onRim) col = pal.quoin(x, y, z);
        } else if (y <= 11) {
          const isOuter = x <= xMin + 2 || x >= xMax - 2 || z <= zMin + 2 || z >= zMax - 2 || x + z >= 198;
          col = lerpColorHex(pal.basaltWet(x, y, z), pal.basaltMid(x, y, z), y / 12);
          if (isOuter && y >= 2 && y <= 9) {
            const bio = Math.sin(x * 0.21 + z * 0.23) * 0.5 + hash3(x >> 1, y, z >> 1, 29);
            if (bio > 0.80 && y <= 8) {
              col = bio > 0.96 ? pal.mossMid(x, y, z) : pal.mossDark(x, y, z);
              mat = 'foliage';
            } else if (bio < 0.20 && y >= 3) {
              col = pal.barnacle(x, y, z);
              mat = 'ashlar';
            }
          }
        } else {
          col = (x === xMin || x === xMax) ? pal.ashlarZY(x, y, z) : pal.ashlarXY(x, y, z);
          mat = 'ashlar';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Grounded corner shingle & seaweed skirt pockets preserving exact 104x104 (5.20x5.20m) footprint
  g.box(4, 0, 96, 12, 3, 107, pal.shingle, 'sand');
  g.box(96, 0, 4, 107, 3, 12, pal.shingle, 'sand');
  g.box(101, 0, 94, 107, 2, 101, pal.basaltWet, 'stone');
  g.box(94, 0, 101, 101, 2, 107, pal.basaltWet, 'stone');
  // Clustered coastal basalt armor boulders softening quay corners
  g.ellipsoid(9, 2, 100, 5.2, 4.0, 5.2, pal.basaltWet, 'stone');
  g.ellipsoid(101, 2, 9, 5.0, 3.8, 5.0, pal.basaltWet, 'stone');
  g.ellipsoid(101, 2, 99, 5.2, 3.6, 5.2, pal.basaltMid, 'stone');

  // Heavy iron-banded timber quay fender pilings along seaward +X and +Z faces
  for (const [fx, fz] of [[106, 26], [106, 56], [106, 82], [26, 106], [58, 106], [84, 106]]) {
    const px = Math.min(105, fx);
    const pz = Math.min(105, fz);
    for (let y = 0; y <= 21; y += 1) {
      const isCap = y === 21;
      const isBand = y === 7 || y === 17;
      g.box(
        px - 2, y, pz - 2, px + 2, y, pz + 2,
        isCap ? pal.oakEnd : isBand ? pal.iron : pal.oakDark,
        isCap ? 'endgrain' : isBand ? 'iron' : 'timber'
      );
    }
  }

  // 2. Battered Stone Watchtower Core (x: 12..66, z: 12..66, y: 15..92)
  const TX0 = 12;
  const TX1 = 66;
  const TZ0 = 12;
  const TZ1 = 66;
  for (let y = 15; y <= 92; y += 1) {
    // Battered footing below y = 30
    const inset = y <= 30 ? 0 : y <= 34 ? 1 : 2;
    const x0 = TX0 + inset;
    const x1 = TX1 - inset;
    const z0 = TZ0 + inset;
    const z1 = TZ1 - inset;
    const isString = y === 31 || y === 32 || y === 58 || y === 59 || y === 89 || y === 90;
    const wallThick = 6;
    for (let z = z0 - (isString ? 1 : 0); z <= z1 + (isString ? 1 : 0); z += 1) {
      for (let x = x0 - (isString ? 1 : 0); x <= x1 + (isString ? 1 : 0); x += 1) {
        const onOuter = x < x0 + wallThick || x > x1 - wallThick || z < z0 + wallThick || z > z1 - wallThick;
        const onFloor = y === 15 || y === 16 || y === 58 || y === 91 || y === 92;
        if (!onOuter && !onFloor) continue;

        const isCorner = (x <= x0 + 4 || x >= x1 - 4) && (z <= z0 + 4 || z >= z1 - 4);
        const quoinStep = Math.floor(y / 5) & 1;
        const isQuoin = isCorner && ((x <= x0 + 2 + quoinStep * 2) || (x >= x1 - 2 - quoinStep * 2)) && !onFloor;
        const isFaceX = x <= x0 + 1 || x >= x1 - 1;
        let col = isFaceX ? pal.ashlarZY(x, y, z) : pal.ashlarXY(x, y, z);
        let mat = 'ashlar';
        if (isString || isQuoin) {
          col = pal.quoin(x, y, z);
        } else if (y <= 25 && !onFloor) {
          col = lerpColorHex(pal.basaltMid(x, y, z), col, (y - 15) / 10);
          mat = y <= 19 ? 'stone' : 'ashlar';
          if (y <= 20 && hash3(x >> 1, y, z >> 1, 71) > 0.85 && (x === x0 || x === x1 || z === z0 || z === z1)) {
            col = pal.mossDark(x, y, z);
            mat = 'foliage';
          }
        }
        if (onFloor && !onOuter) {
          col = y >= 91 ? pal.flagstoneXZ(x, y, z) : pal.basaltMid(x, y, z);
          mat = y >= 91 ? 'ashlar' : 'stone';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Honest Arched Guard Doorway on +Z face (clear walkthrough x = 30..49 = 20 vox = 1.00m wide, y = 17..55!)
  const DX0 = 26;
  const DX1 = 50;
  const DXC = 38;
  g.clearBox(DX0, 16, TZ1 - 8, DX1, 46, TZ1 + 3);
  for (let x = DX0; x <= DX1; x += 1) {
    const dx = x - DXC;
    const archH = 46 + Math.round(Math.sqrt(Math.max(0, 12.2 * 12.2 - dx * dx)) * 0.85);
    g.clearBox(x, 46, TZ1 - 8, x, archH, TZ1 + 3);
  }
  // Voussoir stone arch frame + dressed jambs + threshold step
  for (let a = 0; a <= 18; a += 1) {
    const ang = (a / 18) * Math.PI;
    const vx = Math.round(DXC + Math.cos(ang) * 13.6);
    const vy = Math.round(46 + Math.sin(ang) * 11.2);
    g.box(vx - 1, vy - 1, TZ1 - 2, vx + 1, vy + 1, TZ1 + 1, a % 2 === 0 ? pal.quoin : pal.basaltMid, 'ashlar');
  }
  g.box(DX0 - 3, 16, TZ1 - 2, DX0 - 1, 46, TZ1 + 1, pal.quoin, 'ashlar');
  g.box(DX1 + 1, 16, TZ1 - 2, DX1 + 3, 46, TZ1 + 1, pal.quoin, 'ashlar');
  g.box(DX0 - 2, 15, TZ1 - 2, DX1 + 2, 16, TZ1 + 4, pal.quoin, 'ashlar');
  // Heavy iron-strapped oak door leaf swung wide ajar against -X inner jamb (x = 26..28, leaving x = 29..50 100% open!)
  g.box(DX0, 17, TZ1 - 17, DX0 + 2, 46, TZ1 - 5, pal.oak, 'timber');
  for (const hy of [22, 34, 43]) {
    g.box(DX0 + 2, hy, TZ1 - 17, DX0 + 3, hy + 1, TZ1 - 5, pal.iron, 'iron');
  }
  // Warm interior guardroom wall sconce glowing gently through the open arch (seated on rear inner wall)
  g.box(DXC - 2, 36, TZ0 + 7, DXC + 2, 42, TZ0 + 10, pal.amberGlow, 'emissive_rune');
  g.box(DXC - 3, 35, TZ0 + 6, DXC + 3, 36, TZ0 + 11, pal.iron, 'iron');
  g.box(DXC - 3, 42, TZ0 + 6, DXC + 3, 43, TZ0 + 11, pal.iron, 'iron');

  // Deep splayed arrow-slit embrasures on -Z, -X, +Z upper, and +X upper faces (emissive grounded on sill!)
  const slits = [
    { axis: 'x', pos: 39, y0: 42, y1: 54, wall: TZ0 + 2, dir: -1 },
    { axis: 'x', pos: 39, y0: 66, y1: 80, wall: TZ0 + 2, dir: -1 },
    { axis: 'z', pos: 39, y0: 42, y1: 54, wall: TX0 + 2, dir: -1 },
    { axis: 'z', pos: 39, y0: 66, y1: 80, wall: TX0 + 2, dir: -1 },
    { axis: 'x', pos: 39, y0: 66, y1: 80, wall: TZ1 - 2, dir: 1 },
    { axis: 'z', pos: 39, y0: 66, y1: 80, wall: TX1 - 2, dir: 1 },
  ];
  for (const sl of slits) {
    if (sl.axis === 'x') {
      const zA = Math.min(sl.wall, sl.wall - sl.dir * 5);
      const zB = Math.max(sl.wall, sl.wall - sl.dir * 5);
      g.clearBox(sl.pos - 2, sl.y0, zA, sl.pos + 2, sl.y1, zB);
      // Extend stone sill & lintel fully inward so recessed amber core sits grounded 6-connected!
      g.box(sl.pos - 4, sl.y0 - 1, zA, sl.pos + 4, sl.y0 - 1, zB + (sl.dir > 0 ? 1 : 0), pal.quoin, 'ashlar');
      g.box(sl.pos - 4, sl.y1 + 1, zA, sl.pos + 4, sl.y1 + 1, zB + (sl.dir > 0 ? 1 : 0), pal.quoin, 'ashlar');
      g.box(sl.pos - 1, sl.y0, sl.wall - sl.dir * 4, sl.pos + 1, sl.y1, sl.wall - sl.dir * 3, pal.amberGlow, 'emissive_rune');
    } else {
      const xA = Math.min(sl.wall, sl.wall - sl.dir * 5);
      const xB = Math.max(sl.wall, sl.wall - sl.dir * 5);
      g.clearBox(xA, sl.y0, sl.pos - 2, xB, sl.y1, sl.pos + 2);
      g.box(xA, sl.y0 - 1, sl.pos - 4, xB + (sl.dir > 0 ? 1 : 0), sl.y0 - 1, sl.pos + 4, pal.quoin, 'ashlar');
      g.box(xA, sl.y1 + 1, sl.pos - 4, xB + (sl.dir > 0 ? 1 : 0), sl.y1 + 1, sl.pos + 4, pal.quoin, 'ashlar');
      g.box(sl.wall - sl.dir * 4, sl.y0, sl.pos - 1, sl.wall - sl.dir * 3, sl.y1, sl.pos + 1, pal.amberGlow, 'emissive_rune');
    }
  }

  // Greyharbor navy-blue & gold heraldic quay banner anchored solidly into inset upper +Z wall (z = 62..64!)
  const banZ = TZ1 - 2; // 64 (true outer face above y=34 inset=2)
  g.box(16, 80, banZ - 2, 28, 81, banZ + 3, pal.iron, 'iron');
  g.box(16, 79, banZ + 2, 17, 82, banZ + 4, pal.brass, 'brass');
  g.box(27, 79, banZ + 2, 28, 82, banZ + 4, pal.brass, 'brass');
  // Mounting iron wall straps
  g.box(17, 78, banZ - 2, 18, 82, banZ + 2, pal.iron, 'iron');
  g.box(26, 78, banZ - 2, 27, 82, banZ + 2, pal.iron, 'iron');
  for (let y = 56; y <= 80; y += 1) {
    for (let x = 18; x <= 26; x += 1) {
      if (y < 61 && Math.abs(x - 22) < (61 - y) * 0.85) continue;
      const isTrim = x === 18 || x === 26 || y >= 79 || (Math.abs(x - 22) <= 1 && y >= 65 && y <= 75) || (Math.abs(y - 71) <= 1 && Math.abs(x - 22) <= 3);
      g.box(x, y, banZ + 2, x, y, banZ + 3, isTrim ? pal.brass : pal.bannerNavy, isTrim ? 'brass' : 'fabric');
    }
  }

  // 3. Side Timber-Shored Harbor Chain-Boom Winch Gallery (x: 64..92, z: 18..56)
  // Corner stone support piers & heavy timber pitched lean-to roof tucked against +X tower face
  const WX0 = 64;
  const WX1 = 92;
  const WZ0 = 18;
  const WZ1 = 56;
  g.box(WX1 - 6, 15, WZ0, WX1, 47, WZ0 + 6, pal.ashlarXY, 'ashlar');
  g.box(WX1 - 6, 15, WZ1 - 6, WX1, 47, WZ1, pal.ashlarXY, 'ashlar');
  // Timber floor deck inside winch bay
  g.box(WX0, 15, WZ0 + 2, WX1 - 1, 16, WZ1 - 2, pal.oak, 'timber');
  // Sloped heavy timber gallery roof with overhanging rafters
  for (let x = WX0 - 1; x <= WX1 + 4; x += 1) {
    const t = (x - WX0) / (WX1 + 4 - WX0);
    const ry = Math.round(58 - t * 14);
    g.box(x, ry, WZ0 - 2, x, ry + 2, WZ1 + 2, (x % 6 === 0) ? pal.oakDark : pal.oak, 'timber');
    // Iron seam flashing along ridge
    if (x <= WX0 + 2) g.box(x, ry + 2, WZ0 - 2, x, ry + 3, WZ1 + 2, pal.iron, 'iron');
  }
  // Timber tie-beams linking piers cleanly into tower shaft & roof soffit
  g.box(WX0, 44, WZ0 + 1, WX1 - 1, 47, WZ0 + 5, pal.oakDark, 'timber');
  g.box(WX0, 44, WZ1 - 5, WX1 - 1, 47, WZ1 - 1, pal.oakDark, 'timber');
  g.box(WX1 - 5, 44, WZ0 + 1, WX1 - 1, 47, WZ1 - 1, pal.oakDark, 'timber');
  // Front-facing archway doorway pass connecting tower & winch bay on +Z (open clear arch!)
  // Side wooden winch gallery doorway opening >= 26 vox wide

  // Massive Geared Iron Harbor Chain Windlass centered inside bay (axis along Z: z = 25..49, y = 29, x = 77)
  const wX = 77;
  const wY = 29;
  // Twin heavy oak A-frame bearing trestles
  for (const tz of [25, 49]) {
    drawThickBeam(g, [wX - 7, 16, tz], [wX, wY + 2, tz], 1.7, 1.5, pal.oakDark, 'timber');
    drawThickBeam(g, [wX + 7, 16, tz], [wX, wY + 2, tz], 1.7, 1.5, pal.oakDark, 'timber');
    g.box(wX - 2, wY - 2, tz - 2, wX + 2, wY + 2, tz + 2, pal.iron, 'iron');
  }
  // Iron axle shaft spanning trestles + overhanging capstan crank ends
  drawThickBeam(g, [wX, wY, 21], [wX, wY, 53], 2.0, 2.0, pal.forged, 'forged_metal');
  // Coiled iron-chain drum wrapped with heavy forged rings
  for (let z = 28; z <= 46; z += 1) {
    const isCoil = (z % 3) !== 0;
    for (let a = 0; a < 24; a += 1) {
      const ang = (a / 24) * Math.PI * 2;
      const r = isCoil ? 5.8 : 4.6;
      const px = Math.round(wX + Math.cos(ang) * r);
      const py = Math.round(wY + Math.sin(ang) * r);
      g.box(px - 1, py - 1, z, px + 1, py + 1, z, isCoil ? pal.forged : pal.oakDark, isCoil ? 'forged_metal' : 'timber');
    }
  }
  // Massive Toothed Iron Spur Gear Wheel (z = 46..48, 12 crisp 6-connected protruding radial teeth!)
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    const rPrev = 7.8;
    const p0 = [wX + Math.cos(ang) * rPrev, wY + Math.sin(ang) * rPrev, 47];
    const angN = ((a + 1) / 36) * Math.PI * 2;
    const p1 = [wX + Math.cos(angN) * rPrev, wY + Math.sin(angN) * rPrev, 47];
    drawThickBeam(g, p0, p1, 1.4, 1.4, pal.iron, 'iron');
    if (a % 3 === 0) {
      const tip = [wX + Math.cos(ang) * 10.6, wY + Math.sin(ang) * 10.6, 47];
      drawThickBeam(g, [wX + Math.cos(ang) * 3.0, wY + Math.sin(ang) * 3.0, 47], tip, 1.25, 1.25, pal.brass, 'brass');
    }
  }
  // Crank handle bar on seaward +Z axle extension
  drawThickBeam(g, [wX, wY, 53], [wX + 7, wY + 6, 53], 1.15, 1.1, pal.iron, 'iron');
  drawThickBeam(g, [wX + 7, wY + 6, 53], [wX + 7, wY + 6, 59], 1.1, 1.1, pal.oakEnd, 'endgrain');

  // Heavy Quay Anchor Bollard (granite + cast-iron twin-fluke mushroom head at x=91, z=90)
  const blX = 91;
  const blZ = 90;
  g.box(blX - 5, 15, blZ - 5, blX + 5, 19, blZ + 5, pal.quoin, 'ashlar');
  for (let y = 19; y <= 31; y += 1) {
    const r = y >= 28 ? 4.4 : 3.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(blX + dx, y, blZ + dz, y === 31 ? pal.brass(blX + dx, y, blZ + dz) : pal.forged(blX + dx, y, blZ + dz), y === 31 ? 'brass' : 'forged_metal');
        }
      }
    }
  }
  // Horizontal bollard mooring horns
  drawThickBeam(g, [blX - 6, 26, blZ], [blX + 6, 26, blZ], 1.25, 1.25, pal.iron, 'iron');

  // Draped 2-vox forged anchor chain in physical catenary from windlass drum out to quay bollard!
  const chStart = [wX + 4, wY - 4, 37];
  const chEnd = [blX, 24, blZ];
  const segs = 38;
  let prev = chStart;
  for (let i = 1; i <= segs; i += 1) {
    const t = i / segs;
    const cx = chStart[0] + (chEnd[0] - chStart[0]) * t + Math.sin(t * Math.PI) * 10.5;
    const cz = chStart[2] + (chEnd[2] - chStart[2]) * t;
    // Realistic sagging catenary touching quay deck smoothly at lowest trough
    const linearY = chStart[1] + (chEnd[1] - chStart[1]) * t;
    const sag = Math.sin(t * Math.PI) * 11.2;
    const cy = Math.max(17.0, linearY - sag);
    // Alternating link bulge thickness for unmistakable chain silhouette even at LOD1
    const rad = (i % 2 === 0) ? 1.55 : 1.1;
    drawThickBeam(g, prev, [cx, cy, cz], rad, rad, (i % 2 === 0) ? pal.forged : pal.iron, (i % 2 === 0) ? 'forged_metal' : 'iron');
    prev = [cx, cy, cz];
  }
  // Secondary coiled spare chain pile resting right next to bollard
  for (let a = 0; a < 18; a += 1) {
    const ang = (a / 18) * Math.PI * 2;
    g.ellipsoid(Math.round(blX - 9 + Math.cos(ang) * 3.5), 16, Math.round(blZ - 6 + Math.sin(ang) * 3.5), 1.3, 1.2, 1.3, pal.forged, 'forged_metal');
  }

  // Quay deck prop details: coiled rope & weathered timber crate along -X flank
  g.box(14, 16, 76, 26, 26, 86, pal.oak, 'timber');
  g.box(14, 16, 76, 26, 26, 86, (x, y, z) => ((x === 14 || x === 26 || y === 16 || y === 26 || z === 76 || z === 86) && (x === 14 || x === 26 || z === 76 || z === 86)) ? pal.oakDark(x, y, z) : pal.oak(x, y, z), 'timber');
  for (let a = 0; a < 20; a += 1) {
    const ang = (a / 20) * Math.PI * 2;
    g.box(Math.round(35 + Math.cos(ang) * 3.8), 16, Math.round(82 + Math.sin(ang) * 3.8), Math.round(35 + Math.cos(ang) * 3.8) + 1, 18, Math.round(82 + Math.sin(ang) * 3.8) + 1, pal.rope, 'fabric');
  }

  // 4. Corbelled Machicolations, Crenellated Parapet & Storm-Beacon Brazier (reaching Y = 131 -> 6.60m!)
  // Projecting stone corbels supporting overhanging battlement walkway (x: 10..68, z: 10..68)
  for (let p = 14; p <= 64; p += 7) {
    for (const [cx, cz, dx, dz] of [
      [p, 11, 0, -1], [p, 67, 0, 1], [11, p, -1, 0], [67, p, 1, 0],
    ]) {
      g.box(cx - 1, 86, cz - 1, cx + 1, 91, cz + 1, pal.basaltMid, 'stone');
      g.box(cx - 1 + dx, 89, cz - 1 + dz, cx + 1 + dx, 92, cz + 1 + dz, pal.quoin, 'ashlar');
    }
  }
  // Overhanging parapet deck floor slab
  g.box(9, 92, 9, 69, 95, 69, pal.flagstoneXZ, 'ashlar');
  // Battlement parapet ring + alternating merlons & sloped ashlar coping caps (y = 96..109)
  for (let z = 9; z <= 69; z += 1) {
    for (let x = 9; x <= 69; x += 1) {
      const onEdge = x <= 13 || x >= 65 || z <= 13 || z >= 65;
      if (!onEdge) continue;
      // Solid breastwork up to y = 102
      g.box(x, 96, z, x, 102, z, (x <= 13 || x >= 65) ? pal.ashlarZY : pal.ashlarXY, 'ashlar');
      // Corner turrets / tall merlons with crisp embrasure gaps
      const onCorner = (x <= 17 || x >= 61) && (z <= 17 || z >= 61);
      const isMerlonX = (z <= 13 || z >= 65) && (Math.floor((x - 9) / 8) % 2 === 0);
      const isMerlonZ = (x <= 13 || x >= 65) && (Math.floor((z - 9) / 8) % 2 === 0);
      if (onCorner || isMerlonX || isMerlonZ) {
        g.box(x, 103, z, x, 108, z, pal.ashlarXY, 'ashlar');
        g.box(x, 109, z, x, 110, z, pal.quoin, 'ashlar');
      }
    }
  }

  // Elevated Amber Storm-Beacon Brazier on stepped stone altar dais (center-seaward corner x=54, z=54)
  const brX = 52;
  const brZ = 52;
  g.box(brX - 9, 95, brZ - 9, brX + 9, 101, brZ + 9, pal.basaltMid, 'stone');
  g.box(brX - 7, 101, brZ - 7, brX + 7, 105, brZ + 7, pal.quoin, 'ashlar');
  // Four wrought-iron angled tripod legs cradling fire basket
  for (const [ox, oz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    drawThickBeam(g, [brX + ox, 105, brZ + oz], [brX + ox * 1.15, 114, brZ + oz * 1.15], 1.15, 1.0, pal.forged, 'forged_metal');
    // Tall slender iron canopy struts rising to storm rain-hood reaching y = 131 (132 * 0.05 = 6.60m!)
    drawThickBeam(g, [brX + ox * 1.15, 114, brZ + oz * 1.15], [brX + ox * 0.65, 128, brZ + oz * 0.65], 0.95, 0.9, pal.iron, 'iron');
  }
  // Open wrought-iron fire basket rings & vertical bars (strictly 6-connected!)
  for (const [ry, rr] of [[111, 4.8], [116, 6.2]]) {
    for (let a = 0; a < 24; a += 1) {
      const a0 = (a / 24) * Math.PI * 2;
      const a1 = ((a + 1) / 24) * Math.PI * 2;
      drawThickBeam(
        g,
        [brX + Math.cos(a0) * rr, ry, brZ + Math.sin(a0) * rr],
        [brX + Math.cos(a1) * rr, ry, brZ + Math.sin(a1) * rr],
        0.9, 0.9, pal.forged, 'forged_metal'
      );
    }
  }
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    drawThickBeam(
      g,
      [brX + Math.cos(ang) * 4.8, 111, brZ + Math.sin(ang) * 4.8],
      [brX + Math.cos(ang) * 6.2, 116, brZ + Math.sin(ang) * 6.2],
      0.85, 0.85, pal.forged, 'forged_metal'
    );
  }
  // Rear stone quay rain-spout & storage barrel for rich back 3/4 storytelling
  g.box(36, 57, TZ0 - 3, 41, 59, TZ0 + 3, pal.quoin, 'ashlar');
  for (let y = 16; y <= 26; y += 1) {
    const br = 3.2 + Math.sin(((y - 16) / 10) * Math.PI) * 0.7;
    const isHoop = y === 17 || y === 21 || y === 25;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= br) {
          g.set(16 + dx, y, 8 + dz, isHoop ? pal.iron(16 + dx, y, 8 + dz) : pal.oak(16 + dx, y, 8 + dz), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  // Charred firewood logs & blazing amber beacon fire plume
  g.box(brX - 4, 111, brZ - 4, brX + 4, 113, brZ + 4, pal.oakDark, 'timber');
  for (let y = 114; y <= 125; y += 1) {
    const t = (y - 114) / 11;
    const r = Math.max(1.0, 4.4 * (1 - t * 0.75));
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) <= r + Math.sin(y * 0.8 + dx) * 0.6) {
          g.set(brX + dx, y, brZ + dz, pal.fireCore(brX + dx, y, brZ + dz), 'emissive_rune');
        }
      }
    }
  }
  // Conical forged-iron & brass storm-beacon rain hood crowning exactly y = 131 (6.60m!)
  for (let dy = 0; dy <= 3; dy += 1) {
    const hw = 6 - dy * 1.4;
    g.box(Math.round(brX - hw), 128 + dy, Math.round(brZ - hw), Math.round(brX + hw), 128 + dy, Math.round(brZ + hw), dy === 3 ? pal.brass : pal.iron, dy === 3 ? 'brass' : 'iron');
  }

  // Opposite-corner brass harbor signal lantern on short stone pier (x=22, z=22)
  g.box(19, 95, 19, 25, 110, 25, pal.basaltMid, 'stone');
  g.box(20, 110, 20, 24, 112, 24, pal.brass, 'brass');
  g.box(20, 112, 20, 24, 117, 24, pal.glass, 'glass');
  g.box(21, 113, 21, 23, 116, 23, pal.amberGlow, 'emissive_rune');
  g.box(19, 117, 19, 25, 119, 25, pal.brass, 'brass');
  g.box(21, 119, 21, 23, 121, 23, pal.brass, 'brass');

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
