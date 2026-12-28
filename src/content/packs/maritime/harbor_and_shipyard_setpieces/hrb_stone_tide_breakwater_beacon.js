/**
 * @file src/content/packs/maritime/harbor_and_shipyard_setpieces/hrb_stone_tide_breakwater_beacon.js
 * Wave 9C-1 Maritime Setpiece 1/4: `hrb_stone_tide_breakwater_beacon`
 * (Stone Tide Breakwater Beacon / 海港防波堤石砌潮汐灯塔)
 *
 * Sculpted at 0.05m micro-voxel pitch (~3.8m x 3.8m x 6.4m):
 * - Battered Greyharbor granite breakwater plinth with dark wet mossy waterline band,
 *   barnacle crusting, kelp fronds, fender timbers, mooring ring, and pale sand pockets.
 * - Curved exterior stone staircase spiraling up the battered ashlar masonry shaft with
 *   continuous masonry spandrel support and 2-vox-thick wrought-iron handrail.
 * - Recessed arched oak harbor door, projecting stringcourses, alternating corner quoins,
 *   and corbelled stone observation parapet deck with forged-iron railings.
 * - Projecting forged-iron davit cradling a flared verdigris bronze/brass harbor fog-bell
 *   with iron clapper and braided pull-rope anchored to a shaft cleat.
 * - Open-barred brass storm-lantern turret housing a warm Fresnel amber-gold beacon core,
 *   topped with a ribbed verdigris cupola dome, storm vent hood, and weathervane finial.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, lathe, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'hrb_stone_tide_breakwater_beacon';
export const VOXEL_SIZE = 0.05;

const DIM_X = 88;
const DIM_Y = 136;
const DIM_Z = 88;
const CX = 44;
const CZ = 44;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte_voxel, zero fluids)
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'foliage',
  'sand',
  'glass',
  'emissive_rune',
  'thatch',
  'fabric',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '海港防波堤石砌潮汐灯塔',
  nameEn: 'Stone Tide Breakwater Beacon',
  lore: '矗立在灰港南湾防波堤尽头的花岗岩潮汐信标塔，底座覆盖湿润海苔与藤壶，弧形外石阶盘旋而上，配绿锈铜雾钟与黄铜格栅风暴灯楼。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'harbor_beacon',
  polityId: 'kingdom_greyharbor_south',
  voxelSize: VS_REF(),
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'arched_turret',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  tags: Object.freeze([
    'harbor_and_shipyard_setpieces',
    'breakwater_beacon',
    'lighthouse',
    'fog_bell',
    'coastal_harbor',
    'coastal_saltmarsh_harbor',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

function VS_REF() {
  return VOXEL_SIZE;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_beacon_door',
    role: 'enter',
    portId: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 1.85 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 1.35 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 1.9 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_beacon_fog_bell',
    role: 'interact',
    portId: 'fog_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 4.3, z: 0.4 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4, y: 4.3, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 4.3, z: 0.4 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door', kind: 'control', socket: 'sock_beacon_door', at: Object.freeze([0, 1.1, 1.35]) }),
    Object.freeze({ id: 'fog_bell', kind: 'clue', socket: 'sock_beacon_fog_bell', at: Object.freeze([1.4, 4.3, 0.0]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

function hash3(x, y, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** Thick 6-connected capsule guaranteed to survive LOD1 (2x2x2 pooling) when r >= 0.9. */
function drawThickBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.1));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.45);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.2) {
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

function octagonMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.725);
}

function createPalettes() {
  return {
    graniteDry: paint('ashlar', 0x737980, { courseH: 5, blockW: 10, blockD: 10, variance: 0.13 }),
    graniteMid: paint('ashlar', 0x5c6369, { courseH: 5, blockW: 9, blockD: 9, variance: 0.13 }),
    graniteWet: paint('ashlar', 0x2e3538, { courseH: 5, blockW: 10, blockD: 10, variance: 0.11 }),
    ashlarLight: paint('ashlar', 0x8b9094, { courseH: 4, blockW: 8, blockD: 8, variance: 0.10 }),
    coping: paint('ashlar', 0x9aa0a2, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.10 }),
    mossDark: paint('fur', 0x274d2c, { variance: 0.14 }),
    mossBright: paint('fur', 0x417a43, { variance: 0.13 }),
    barnacle: paint('ashlar', 0xbdb7a4, { courseH: 2, blockW: 4, variance: 0.10 }),
    sand: paint('plaster', 0xb9aa8c, { plane: 'xz', variance: 0.11 }),
    oak: paint('timber', 0x5f432b, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.12 }),
    oakDark: paint('timber', 0x3b2a1d, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 }),
    iron: paint('metal', 0x414850, { variance: 0.10 }),
    forged: paint('metal', 0x353b42, { variance: 0.09 }),
    brass: paint('metal', 0xcfa03e, { variance: 0.09 }),
    brassBright: paint('metal', 0xe6be5c, { variance: 0.08 }),
    verdigris: paint('metal', 0x4b877a, { variance: 0.12 }),
    verdigrisDark: paint('metal', 0x336058, { variance: 0.11 }),
    rope: paint('thatch', 0xb29664, { variance: 0.12 }),
    pennantRed: paint('silk', 0x9e3229, { variance: 0.09 }),
    pennantCream: paint('silk', 0xdccfb4, { variance: 0.08 }),
    lampCore: (x, y, z) => {
      const band = ((y - 98) % 3 === 0);
      if (band) return ((x + z) & 1) === 0 ? 0xffcf5a : 0xffe89e;
      return 0xffb336;
    },
  };
}

function shaftRadiusAtY(y) {
  if (y < 20) return 24.5;
  const t = Math.min(1, (y - 20) / 64);
  return 23.0 - t * 6.8;
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Broad battered coastal granite breakwater plinth (y = 0..21, full span ~74 vox = 3.7m)
  for (let y = 0; y <= 21; y += 1) {
    const t = y / 21;
    const baseR = 36.2 - t * 11.4; // flares cleanly to ~3.6m-3.7m at y=0..1
    const isCoping = y >= 20;
    const isWaterline = y <= 14;
    for (let z = 4; z < DIM_Z - 4; z += 1) {
      for (let x = 4; x < DIM_X - 4; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const oct = octagonMetric(dx, dz);
        const circ = Math.hypot(dx, dz);
        const d = oct * 0.65 + circ * 0.35;
        // Subtle quarried stone block relief on outer ring
        const edgeJitter = (Math.floor(y / 5) & 1) * 0.35 + (hash3(x >> 2, y >> 2, z >> 2, 11) - 0.5) * 0.5;
        if (d <= baseR + (isCoping ? 0.8 : edgeJitter)) {
          let col;
          let mat = 'stone';
          if (isCoping) {
            col = pal.coping(x, y, z);
            mat = 'ashlar';
          } else if (isWaterline) {
            const wetT = Math.max(0, Math.min(1, (14 - y) / 10));
            col = lerpColorHex(pal.graniteMid(x, y, z), pal.graniteWet(x, y, z), wetT);
            // Outer mossy waterline band (y = 2..11)
            const isOuter = d >= baseR - 2.1;
            if (isOuter && y >= 2 && y <= 11) {
              const mossNoise = Math.sin(Math.atan2(dz, dx) * 5.0 + y * 0.25) * 0.5 + hash3(x >> 1, y, z >> 1, 71);
              if (mossNoise > 0.82 && y <= 9) {
                col = mossNoise > 1.15 ? pal.mossBright(x, y, z) : pal.mossDark(x, y, z);
                mat = 'foliage';
              } else if (mossNoise < 0.22 && y >= 4 && y <= 10) {
                col = pal.barnacle(x, y, z);
                mat = 'ashlar';
              }
            }
          } else {
            col = pal.graniteMid(x, y, z);
            // Corner cut ashlar accents
            if (d >= baseR - 1.5 && Math.abs(Math.abs(dx) - Math.abs(dz)) < 4) {
              col = pal.ashlarLight(x, y, z);
              mat = 'ashlar';
            }
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // Heavy breakwater rock armor wedges around base perimeter so span reaches ~3.8m cleanly (y = 0..8)
  const armorAngles = [0.25, 0.95, 1.82, 2.55, 3.35, 4.18, 5.05, 5.82];
  for (let i = 0; i < armorAngles.length; i += 1) {
    const a = armorAngles[i];
    const ax = CX + Math.cos(a) * 34.0;
    const az = CZ + Math.sin(a) * 34.0;
    const rx = 4.2 + (i % 2) * 1.0;
    const rz = 4.2 + ((i + 1) % 2) * 0.9;
    const ry = 4.5 + (i % 3) * 1.3;
    for (let y = 0; y <= Math.ceil(ry); y += 1) {
      const f = Math.max(0.2, 1 - (y / (ry + 1.5)) * 0.7);
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          if (Math.hypot(dx / (rx * f), dz / (rz * f)) <= 1.0) {
            const px = Math.round(ax + dx);
            const pz = Math.round(az + dz);
            if (!g.inBounds(px, y, pz)) continue;
            const useMoss = y >= 2 && y <= 5 && hash3(px, y, pz, 99) > 0.65;
            g.set(px, y, pz, useMoss ? pal.mossDark(px, y, pz) : pal.graniteWet(px, y, pz), useMoss ? 'foliage' : 'stone');
          }
        }
      }
    }
  }
  // Ensure exact cardinal grounding anchor boulders at +-X and +-Z for crisp ~3.8m x 3.8m silhouette
  for (const [bx, bz] of [[CX + 35, CZ], [CX - 35, CZ], [CX, CZ + 35], [CX, CZ - 35]]) {
    g.ellipsoid(bx, 1, bz, 3.0, 2.2, 3.0, pal.graniteWet, 'stone');
    g.box(bx - 2, 0, bz - 2, bx + 2, 1, bz + 2, pal.graniteWet, 'stone');
  }
  // Tidal kelp ribbons draped onto lower wet masonry (2 vox thick, 6-connected to plinth)
  for (const a of [0.6, 2.0, 3.8, 5.4]) {
    const r = 34.0;
    for (let y = 1; y <= 11; y += 1) {
      const drift = Math.sin(y * 0.55 + a) * 0.7;
      const kx = Math.round(CX + Math.cos(a) * (r - (y * 0.45)) + drift);
      const kz = Math.round(CZ + Math.sin(a) * (r - (y * 0.45)));
      const ix = Math.round(CX + Math.cos(a) * (r - (y * 0.45) - 2.0));
      const iz = Math.round(CZ + Math.sin(a) * (r - (y * 0.45) - 2.0));
      g.box(Math.min(kx, ix), y, Math.min(kz, iz), Math.max(kx, ix), y, Math.max(kz, iz), y > 6 ? pal.mossBright : pal.mossDark, 'foliage');
    }
  }
  // Dry pale sand drift nestled in plinth terrace crevices
  for (const a of [1.2, 2.8, 4.7]) {
    const sx = Math.round(CX + Math.cos(a) * 26);
    const sz = Math.round(CZ + Math.sin(a) * 26);
    g.ellipsoid(sx, 20, sz, 3.2, 1.4, 3.0, pal.sand, 'sand');
    g.box(sx - 2, 19, sz - 2, sx + 2, 20, sz + 2, pal.sand, 'sand');
  }

  // Timber bumper fenders & forged mooring ring on front-left & rear plinth faces
  for (const side of [-1, 1]) {
    const fx = CX + side * 26;
    const fz = CZ + 22;
    g.box(fx - 2, 0, fz - 2, fx + 2, 22, fz + 2, pal.oakDark, 'timber');
    g.box(fx - 2, 18, fz - 2, fx + 2, 20, fz + 2, pal.iron, 'iron');
    g.box(fx - 2, 6, fz - 2, fx + 2, 8, fz + 2, pal.iron, 'iron');
    // Connect bumper solidly inward to plinth
    const bridgeX = side > 0 ? fx - 4 : fx + 4;
    g.box(Math.min(fx, bridgeX), 2, fz - 3, Math.max(fx, bridgeX), 20, fz, pal.oakDark, 'timber');
  }

  // 2. Tapered battered ashlar beacon shaft (y = 20..84) with belt courses & quoins
  for (let y = 20; y <= 84; y += 1) {
    const r = shaftRadiusAtY(y);
    const isBand = (y >= 42 && y <= 44) || (y >= 64 && y <= 66) || (y >= 80 && y <= 82);
    const rad = r + (isBand ? 1.4 : 0);
    for (let z = 14; z <= 74; z += 1) {
      for (let x = 14; x <= 74; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = octagonMetric(dx, dz) * 0.45 + Math.hypot(dx, dz) * 0.55;
        if (d <= rad) {
          // Hollow out slight upper interior margin only near door / slits; keep shaft watertight
          if (isBand) {
            g.set(x, y, z, pal.ashlarLight(x, y, z), 'ashlar');
          } else {
            const isQuoin = d >= rad - 1.6 && (Math.abs(dx) < 3.5 || Math.abs(dz) < 3.5) && (Math.floor(y / 4) % 2 === 0);
            const col = isQuoin
              ? pal.ashlarLight(x, y, z)
              : (y < 34 ? lerpColorHex(pal.graniteDry(x, y, z), pal.graniteMid(x, y, z), (34 - y) / 14) : pal.graniteDry(x, y, z));
            const mat = isQuoin || y % 6 === 0 ? 'ashlar' : 'stone';
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  }

  // Vertical chamfered ashlar buttress ribs around the 4 diagonals
  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI * 0.25 + i * Math.PI * 0.5;
    for (let y = 20; y <= 79; y += 1) {
      const r = shaftRadiusAtY(y) + 0.3;
      const bx = CX + Math.cos(a) * r;
      const bz = CZ + Math.sin(a) * r;
      g.box(Math.round(bx - 1.5), y, Math.round(bz - 1.5), Math.round(bx + 1.5), y, Math.round(bz + 1.5), pal.ashlarLight, 'ashlar');
    }
  }

  // Forged iron tie-rod anchor plates on shaft flanks
  for (const [ax, az, ay] of [[CX - 21, CZ, 52], [CX, CZ - 21, 56], [CX + 19, CZ, 60]]) {
    g.box(ax - 1, ay - 2, az - 1, ax + 1, ay + 2, az + 1, pal.iron, 'iron');
    g.box(ax - 2, ay, az - 2, ax + 2, ay, az + 2, pal.forged, 'forged_metal');
  }

  // 3. Curved exterior stone staircase wrapping from (-X, +Z) apron up to doorway landing (+Z)
  // Angle spirals smoothly from PI*0.95 (west-south lower tide apron) to PI*0.52 (front south doorway at +Z)
  const stepCount = 12;
  for (let s = 0; s < stepCount; s += 1) {
    const t = s / (stepCount - 1);
    const a0 = Math.PI * (0.98 - t * 0.44);
    const a1 = a0 - 0.11;
    const topY = 2 + Math.round(t * 19); // rises from y=2 up to y=21 deck
    const rInner = Math.max(14, Math.floor(shaftRadiusAtY(topY)) - 4);
    const rOuter = 31.5 - t * 2.5;
    for (let y = 0; y <= topY; y += 1) {
      const isTread = y >= topY - 1;
      for (let z = 14; z <= 82; z += 1) {
        for (let x = 6; x <= 78; x += 1) {
          const dx = x - CX;
          const dz = z - CZ;
          const d = Math.hypot(dx, dz);
          if (d < rInner || d > rOuter) continue;
          let ang = Math.atan2(dz, dx);
          if (ang < 0) ang += Math.PI * 2;
          if (ang <= a0 && ang >= a1) {
            const mat = isTread ? 'ashlar' : 'stone';
            const col = isTread
              ? pal.coping(x, y, z)
              : (y <= 11 ? lerpColorHex(pal.graniteMid(x, y, z), pal.graniteWet(x, y, z), (11 - y) / 11) : pal.graniteMid(x, y, z));
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
    // Thick 2-vox wrought-iron stair handrail post anchored onto each alternate outer tread
    if (s % 2 === 0 || s === stepCount - 1) {
      const am = (a0 + a1) * 0.5;
      const px = Math.round(CX + Math.cos(am) * (rOuter - 1.2));
      const pz = Math.round(CZ + Math.sin(am) * (rOuter - 1.2));
      g.box(px - 1, topY - 1, pz - 1, px, topY + 11, pz, pal.forged, 'forged_metal');
      g.set(px, topY + 12, pz, pal.brass(px, topY + 12, pz), 'brass');
    }
  }
  // Curved forged-iron handrail connecting balusters cleanly (thick 2-vox radius >= 0.95 for LOD1)
  for (let s = 0; s < stepCount - 1; s += 1) {
    const t0 = s / (stepCount - 1);
    const t1 = (s + 1) / (stepCount - 1);
    const a0 = Math.PI * (0.98 - t0 * 0.44) - 0.055;
    const a1 = Math.PI * (0.98 - t1 * 0.44) - 0.055;
    const r0 = 31.5 - t0 * 2.5 - 1.2;
    const r1 = 31.5 - t1 * 2.5 - 1.2;
    const y0 = 2 + Math.round(t0 * 19) + 10;
    const y1 = 2 + Math.round(t1 * 19) + 10;
    drawThickBeam(
      g,
      [CX + Math.cos(a0) * r0, y0, CZ + Math.sin(a0) * r0],
      [CX + Math.cos(a1) * r1, y1, CZ + Math.sin(a1) * r1],
      1.05, 1.05, pal.forged, 'forged_metal'
    );
    drawThickBeam(
      g,
      [CX + Math.cos(a0) * r0, y0 - 5, CZ + Math.sin(a0) * r0],
      [CX + Math.cos(a1) * r1, y1 - 5, CZ + Math.sin(a1) * r1],
      0.85, 0.85, pal.iron, 'iron'
    );
  }

  // 4. Recessed arched oak harbor door on +Z face (y = 22..47, 19 vox = 0.95m clear!)
  const doorW = 9;
  const doorWallZ = CZ + 22;
  // Clear outer recess first so doorway depth reads strongly
  for (let y = 22; y <= 46; y += 1) {
    const halfW = y <= 38 ? doorW : Math.sqrt(Math.max(0, 81 - (y - 38) * (y - 38)));
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      g.clearBox(CX + dx, y, doorWallZ - 1, CX + dx, y, doorWallZ + 4);
    }
  }
  // Recessed planked oak door & forged iron strap hinges
  for (let y = 22; y <= 46; y += 1) {
    const halfW = y <= 38 ? doorW : Math.sqrt(Math.max(0, 81 - (y - 38) * (y - 38)));
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const x = CX + dx;
      const isSeam = Math.abs(dx) % 3 === 0;
      const isStrap = y === 27 || y === 35;
      const col = isStrap
        ? pal.forged(x, y, doorWallZ - 2)
        : (isSeam ? pal.oakDark(x, y, doorWallZ - 2) : pal.oak(x, y, doorWallZ - 2));
      g.set(x, y, doorWallZ - 2, col, isStrap ? 'forged_metal' : 'timber');
      g.set(x, y, doorWallZ - 1, col, isStrap ? 'forged_metal' : 'timber');
    }
  }
  // Brass ring-handle on right side of door
  g.box(CX + 5, 30, doorWallZ, CX + 6, 33, doorWallZ, pal.brass, 'brass');
  g.set(CX + 5, 31, doorWallZ + 1, pal.brassBright(CX + 5, 31, doorWallZ + 1), 'brass');
  // Protruding granite voussoir arch frame & threshold slab
  g.box(CX - 11, 21, doorWallZ - 1, CX + 11, 22, doorWallZ + 3, pal.coping, 'ashlar');
  for (let a = 0; a <= 22; a += 1) {
    const ang = (a / 22) * Math.PI;
    const vx = Math.round(CX + Math.cos(ang) * 10.4);
    const vy = Math.round(38 + Math.sin(ang) * 9.5);
    g.box(vx - 1, vy - 1, doorWallZ - 1, vx + 1, vy + 1, doorWallZ + 2, a % 2 === 0 ? pal.ashlarLight : pal.graniteDry, 'ashlar');
  }
  g.box(CX - 11, 22, doorWallZ - 1, CX - 9, 39, doorWallZ + 2, pal.ashlarLight, 'ashlar');
  g.box(CX + 9, 22, doorWallZ - 1, CX + 11, 39, doorWallZ + 2, pal.ashlarLight, 'ashlar');
  // Small glowing harbor lantern beside doorway
  g.box(CX - 14, 37, doorWallZ, CX - 12, 39, doorWallZ + 3, pal.forged, 'forged_metal');
  g.box(CX - 13, 33, doorWallZ + 2, CX - 13, 36, doorWallZ + 3, pal.lampCore, 'emissive_rune');
  g.box(CX - 14, 31, doorWallZ + 1, CX - 12, 32, doorWallZ + 4, pal.brass, 'brass');
  g.box(CX - 14, 36, doorWallZ + 1, CX - 12, 37, doorWallZ + 4, pal.brass, 'brass');

  // Narrow arched slit windows on -Z, -X, +X shaft walls
  const slitSpecs = [
    { x: CX, z: CZ - 19, dx: 0, dz: -1, y0: 48, y1: 60 },
    { x: CX - 19, z: CZ, dx: -1, dz: 0, y0: 54, y1: 65 },
    { x: CX + 19, z: CZ, dx: 1, dz: 0, y0: 52, y1: 62 },
  ];
  for (const sl of slitSpecs) {
    for (let y = sl.y0; y <= sl.y1; y += 1) {
      if (sl.dx === 0) {
        g.clearBox(sl.x - 1, y, sl.z - 2, sl.x + 1, y, sl.z + 2);
        g.box(sl.x - 2, y, sl.z - 1, sl.x - 2, y, sl.z + 1, pal.ashlarLight, 'ashlar');
        g.box(sl.x + 2, y, sl.z - 1, sl.x + 2, y, sl.z + 1, pal.ashlarLight, 'ashlar');
        g.box(sl.x - 1, y, sl.z, sl.x + 1, y, sl.z, pal.lampCore, 'emissive_rune');
        g.box(sl.x - 1, y, sl.z + sl.dz, sl.x + 1, y, sl.z + sl.dz, 0xd8eef4, 'glass');
      } else {
        g.clearBox(sl.x - 2, y, sl.z - 1, sl.x + 2, y, sl.z + 1);
        g.box(sl.x - 1, y, sl.z - 2, sl.x + 1, y, sl.z - 2, pal.ashlarLight, 'ashlar');
        g.box(sl.x - 1, y, sl.z + 2, sl.x + 1, y, sl.z + 2, pal.ashlarLight, 'ashlar');
        g.box(sl.x, y, sl.z - 1, sl.x, y, sl.z + 1, pal.lampCore, 'emissive_rune');
        g.box(sl.x + sl.dx, y, sl.z - 1, sl.x + sl.dx, y, sl.z + 1, 0xd8eef4, 'glass');
      }
    }
    g.box(sl.x - 2, sl.y0 - 2, sl.z - 2, sl.x + 2, sl.y0 - 1, sl.z + 2, pal.coping, 'ashlar');
    g.box(sl.x - 2, sl.y1 + 1, sl.z - 2, sl.x + 2, sl.y1 + 2, sl.z + 2, pal.coping, 'ashlar');
  }

  // Coiled hemp hawser resting cleanly beside the doorway landing on y = 22
  for (let dy = 0; dy <= 3; dy += 1) {
    const rMax = 4.2 - dy * 0.45;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rMax && d >= 1.2) {
          g.set(CX + 16 + dx, 22 + dy, CZ + 19 + dz, pal.rope(CX + 16 + dx, 22 + dy, CZ + 19 + dz), 'thatch');
        }
      }
    }
  }

  // 5. Corbelled observation gallery deck (y = 82..91) & thick forged-iron parapet railing
  for (let y = 81; y <= 89; y += 1) {
    const t = (y - 81) / 8;
    const rad = y < 86 ? 16.5 + t * 11.2 : 24.0;
    for (let z = 14; z <= 74; z += 1) {
      for (let x = 14; x <= 74; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = octagonMetric(dx, dz) * 0.55 + Math.hypot(dx, dz) * 0.45;
        if (d <= rad) {
          if (y === 86 || y === 87) {
            g.set(x, y, z, pal.coping(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, y < 85 ? pal.graniteMid(x, y, z) : pal.ashlarLight(x, y, z), y < 85 ? 'stone' : 'ashlar');
          }
        }
      }
    }
  }
  // Stepped corbel teeth beneath gallery overhang (12 radial brackets)
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    drawThickBeam(
      g,
      [CX + Math.cos(a) * 16.0, 77, CZ + Math.sin(a) * 16.0],
      [CX + Math.cos(a) * 23.0, 85, CZ + Math.sin(a) * 23.0],
      1.6, 1.8, pal.ashlarLight, 'ashlar'
    );
  }

  // Observation gallery perimeter forged-iron rail (6-connected beam chords between posts!)
  const railR = 22.8;
  const railPosts = 12;
  const railPts = [];
  for (let i = 0; i < railPosts; i += 1) {
    const a = (i / railPosts) * Math.PI * 2;
    const px = Math.round(CX + Math.cos(a) * railR);
    const pz = Math.round(CZ + Math.sin(a) * railR);
    railPts.push([px, pz]);
    g.box(px - 1, 86, pz - 1, px + 1, 98, pz + 1, pal.forged, 'forged_metal');
    g.box(px - 1, 98, pz - 1, px + 1, 99, pz + 1, pal.brass, 'brass');
  }
  for (let i = 0; i < railPosts; i += 1) {
    const [ax, az] = railPts[i];
    const [bx, bz] = railPts[(i + 1) % railPosts];
    drawThickBeam(g, [ax, 97, az], [bx, 97, bz], 1.35, 1.35, pal.forged, 'forged_metal');
    drawThickBeam(g, [ax, 92, az], [bx, 92, bz], 1.15, 1.15, pal.iron, 'iron');
  }

  // 6. Cantilevered verdigris harbor fog-bell on +X side of gallery (clear silhouette!)
  const bellX = CX + 28;
  const bellZ = CZ + 2;
  // Twin heavy forged davit arm + diagonal brace anchored straight into masonry shaft
  drawThickBeam(g, [CX + 15, 92, bellZ], [bellX + 1, 92, bellZ], 1.5, 1.4, pal.forged, 'forged_metal');
  drawThickBeam(g, [CX + 16, 78, bellZ], [bellX - 3, 91, bellZ], 1.4, 1.25, pal.forged, 'forged_metal');
  drawThickBeam(g, [bellX, 92, bellZ], [bellX, 85, bellZ], 1.4, 1.4, pal.iron, 'iron');
  // Ornate wider, classic cast-bronze harbor fog-bell (lathed on canonical 'brass' key)
  lathe(g, bellX, bellZ, [
    [74, 6.4],
    [75, 5.7],
    [77, 4.9],
    [80, 4.5],
    [83, 4.2],
    [86, 3.3],
    [88, 2.0],
  ], (x, y, z) => {
    const isRim = y <= 75;
    const isBand = y === 79 || y === 84;
    if (isRim) return pal.brass(x, y, z);
    if (isBand) return pal.verdigrisDark(x, y, z);
    return (hash3(x, y, z, 131) > 0.78 ? pal.brass(x, y, z) : pal.verdigris(x, y, z));
  }, 'brass');
  // Iron clapper ball below bell rim (6-connected up through bell core)
  drawThickBeam(g, [bellX, 76, bellZ], [bellX, 71, bellZ], 1.2, 1.5, pal.forged, 'forged_metal');
  // Thick braided hemp bell-pull rope routed cleanly to masonry cleat on shaft
  drawThickBeam(g, [bellX, 72, bellZ], [CX + 21, 56, bellZ], 1.0, 1.0, pal.rope, 'thatch');
  drawThickBeam(g, [CX + 21, 56, bellZ], [CX + 19, 55, bellZ], 1.1, 1.1, pal.oak, 'timber');

  // Red-and-cream harbor signal pennant waving from iron yard-staff on -X gallery rail
  const staffX = CX - 22;
  const staffZ = CZ - 4;
  drawThickBeam(g, [staffX, 86, staffZ], [staffX, 114, staffZ], 1.25, 1.05, pal.forged, 'forged_metal');
  g.box(staffX - 1, 114, staffZ - 1, staffX + 1, 115, staffZ + 1, pal.brassBright, 'brass');
  // Pennant 2 vox thick in Z, 6-connected to staff
  for (let dx = 0; dx <= 14; dx += 1) {
    const t = dx / 14;
    const halfH = Math.max(1, Math.round((1 - t * 0.65) * 4.5));
    const waveZ = Math.round(Math.sin(t * Math.PI * 1.8) * 1.8);
    const isStripe = dx >= 4 && dx <= 7;
    for (let dy = -halfH; dy <= halfH; dy += 1) {
      if (dx > 11 && dy === 0) continue; // swallowtail notch
      const px = staffX - dx;
      const py = 109 + dy;
      const pz = staffZ + waveZ;
      const col = isStripe ? pal.pennantCream(px, py, pz) : pal.pennantRed(px, py, pz);
      g.box(px, py, pz - 1, px, py, pz + 1, col, 'fabric');
    }
  }

  // 7. Open-barred brass storm-lantern turret (y = 89..114)
  // Low chamfered stone lantern pedestal
  for (let y = 89; y <= 94; y += 1) {
    const rad = y < 93 ? 13.5 : 14.5;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        if (octagonMetric(dx, dz) <= rad) {
          g.set(CX + dx, y, CZ + dz, pal.ashlarLight(CX + dx, y, CZ + dz), 'ashlar');
        }
      }
    }
  }

  // Bright warm Fresnel amber-gold storm beacon core (y = 95..109) seated cleanly on pedestal
  lathe(g, CX, CZ, [
    [95, 5.2],
    [97, 6.2],
    [101, 6.8],
    [105, 6.2],
    [108, 4.8],
    [110, 3.0],
  ], pal.lampCore, 'emissive_rune');
  // Brass Fresnel lens framing rings hugging the luminous core (6-connected)
  for (const ry of [97, 102, 107]) {
    const ringR = ry === 102 ? 6.2 : 5.6;
    for (let s = 0; s < 36; s += 1) {
      const a = (s / 36) * Math.PI * 2;
      const rx = Math.round(CX + Math.cos(a) * ringR);
      const rz = Math.round(CZ + Math.sin(a) * ringR);
      g.box(rx, ry, rz, rx, ry, rz, pal.brassBright, 'brass');
      const ix = Math.round(CX + Math.cos(a) * (ringR - 0.8));
      const iz = Math.round(CZ + Math.sin(a) * (ringR - 0.8));
      g.box(ix, ry, iz, ix, ry, iz, pal.brass, 'brass');
    }
  }

  // Thin crisp translucent sea-glass panes surrounding core (leaving clean open air around bars)
  for (let y = 95; y <= 109; y += 1) {
    for (let s = 0; s < 64; s += 1) {
      const a = (s / 64) * Math.PI * 2;
      const gx = Math.round(CX + Math.cos(a) * 10.6);
      const gz = Math.round(CZ + Math.sin(a) * 10.6);
      if (g.get(gx, y, gz) === 0) {
        g.set(gx, y, gz, 0xe8f3d8, 'glass');
      }
    }
  }

  // 8 stout vertical open brass storm-lantern cage bars (2 vox thick -> zero LOD1 gaps!)
  const barR = 12.2;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const bx = Math.round(CX + Math.cos(a) * barR);
    const bz = Math.round(CZ + Math.sin(a) * barR);
    drawThickBeam(g, [bx, 93, bz], [bx, 112, bz], 1.15, 1.15, pal.brass, 'brass');
    // Subtle angled storm-brace lower/upper knuckles
    if (i % 2 === 0) {
      drawThickBeam(g, [bx, 94, bz], [Math.round(CX + Math.cos(a + 0.35) * barR), 102, Math.round(CZ + Math.sin(a + 0.35) * barR)], 0.9, 0.9, pal.brassBright, 'brass');
    }
  }
  // Upper & mid horizontal brass cage rings
  for (const ry of [95, 103, 111]) {
    const thick = ry === 111 ? 1.5 : 1.05;
    for (let s = 0; s < 36; s += 1) {
      const a = (s / 36) * Math.PI * 2;
      g.ellipsoid(Math.round(CX + Math.cos(a) * barR), ry, Math.round(CZ + Math.sin(a) * barR), thick, thick, thick, pal.brass, 'brass');
    }
  }

  // 8. Ribbed verdigris cupola dome roof, storm vent ball & brass wind-vane finial (y = 111..127 -> 6.4m!)
  for (let y = 111; y <= 122; y += 1) {
    const t = (y - 111) / 11;
    const r = y <= 112 ? 15.2 - (y - 111) * 1.4 : Math.sqrt(Math.max(0, 1 - t * t)) * 13.8;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.35 && d >= Math.max(0, r - 2.6)) {
          const ang = Math.atan2(dz, dx);
          const isRib = Math.abs(Math.sin(ang * 4)) < 0.14;
          const col = isRib || y === 111 ? pal.brass(CX + dx, y, CZ + dz) : pal.verdigris(CX + dx, y, CZ + dz);
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }
  // Solid dome crown neck + storm vent sphere + finial spire reaching y = 127 (128 * 0.05 = 6.40m)
  g.box(CX - 3, 120, CZ - 3, CX + 3, 123, CZ + 3, pal.verdigrisDark, 'brass');
  g.ellipsoid(CX, 124, CZ, 2.5, 2.2, 2.5, pal.brassBright, 'brass');
  g.box(CX - 1, 125, CZ - 1, CX + 1, 127, CZ + 1, pal.brass, 'brass');
  // Compact compass arrow vane projecting slightly along X
  drawThickBeam(g, [CX - 6, 126, CZ], [CX + 7, 126, CZ], 0.9, 0.9, pal.brassBright, 'brass');
  g.box(CX + 5, 125, CZ - 1, CX + 6, 127, CZ + 1, pal.brassBright, 'brass');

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

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: g._lastPrunedCount ?? 0,
    lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
  });
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
  buildAtomicBuffers,
});
