/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/p5p_crow_perch_weathered_crag.js
 * Phase 5 Standalone Pure Hard-Voxel Alpine Highland Prop Module:
 * `c10_alp_crow_perch_weathered_crag` - Rook-Perch Weathered Crag (栖鸦风化岩).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid stratified blue-grey
 * alpine granite, crystalline wind-packed snowdrifts, yellow-green and ochre highland lichen,
 * wind-dried twisted dead pine snag, twin glossy black alpine crows, shaded crevice ice-blue
 * glowing moss crystals, and a traveler's sheltered brass storm lantern):
 *  - Grounded fractured granite base and talus scree (`groundOffsetY = 0`, `bufMinY = 0`)
 *    rising into a dramatic slanted overhanging cliff prow with knife-cut wind strata and fissures.
 *  - Thick crystalline snowdrifts on upward ledges and windward ridges, accented by alpine
 *    chartreuse and ochre crustose lichen along the rock waist.
 *  - Gnarled wind-bleached dead pine snag jutting from the western rock cleft with a twig eyrie,
 *    supporting a static pinnacle crow and an articulated scanning branch crow (`perched_watch_crow`,
 *    `mode: 'oscillate'`, `axis: [0, 1, 0]`, zero double-offset).
 *  - Shaded ice-blue luminescent crystal clusters (`emissive_rune`) on front, rear, and flank
 *    fissures paired with a sheltered brass oil lantern (`emissive_glow`) for crisp night readability.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_crow_perch_weathered_crag';

const VS = 0.025;
const NX = 78;
const NY = 86;
const NZ = 72;
const MID_X = 39.0;
const MID_Z = 36.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const GRANITE_ABYSS = paint('ashlar', 0x2a313b);
const GRANITE_SLATE = paint('ashlar', 0x3e4855);
const GRANITE_MID = paint('ashlar', 0x566270);
const GRANITE_BLUEGREY = paint('ashlar', 0x6c7a89);
const GRANITE_FROST = paint('ashlar', 0x8795a3);
const QUARTZ_VEIN = paint('glaze', 0xb6c4d1);

const SNOW_SHADOW = paint('plaster', 0xb7cde0);
const SNOW_MID = paint('plaster', 0xddebf5);
const SNOW_BRIGHT = paint('glaze', 0xf3f9fd);

const LICHEN_CHARTREUSE = paint('fur', 0x8fa844);
const LICHEN_MOSS = paint('fur', 0x5c7a3e);
const LICHEN_OCHRE = paint('ashlar', 0xc98432);

const SNAG_DARK = paint('timber', 0x3d332c);
const SNAG_MID = paint('timber', 0x5d5248);
const SNAG_SILVER = paint('endgrain', 0x867d73);
const TWIG_NEST = paint('thatch', 0x6b563c);

const CROW_JET = paint('feather', 0x161922);
const CROW_SHEEN = paint('feather', 0x262e42);
const CROW_INDIGO = paint('feather', 0x323e59);
const BEAK_HORN = paint('ashlar', 0x525760);
const EYE_GLINT = paint('glaze', 0xd6b86a);

const ICE_RIM = paint('glaze', 0x8ce2f5);
const BRASS_DARK = paint('metal', 0x6e5224);
const BRASS_AGED = paint('metal', 0xa87e34);
const BRASS_BRIGHT = paint('metal', 0xd9ad52);

const EMISSIVE_GLOW_HEX = 0xffcf6e;
const EMISSIVE_RUNE_HEX = 0x68e8ff;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(g.dimX - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(g.dimY - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(g.dimZ - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const pEllipsoid = (g, cx, cy, cz, rx, ry, rz, fn, mat = MAT_STONE) => {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) / ry;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) / rz;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof fn === 'function' ? fn(x, y, z) : fn;
          if (col) g.set(x, y, z, col, mat);
        }
      }
    }
  }
};

const pTube = (g, x0, y0, z0, x1, y1, z1, r0, r1, fn, mat = MAT_WOOD) => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dist = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy + dz * dz) * 2.2));
  for (let i = 0; i <= dist; i += 1) {
    const t = i / dist;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const rad = r0 + (r1 - r0) * t;
    const ir = Math.ceil(rad);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (ox * ox + oy * oy + oz * oz <= rad * rad + 0.25) {
            pSet(g, cx + ox, cy + oy, cz + oz, fn, mat);
          }
        }
      }
    }
  }
};

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export const spec = Object.freeze({
  id: entryId,
  name: '栖鸦风化岩',
  nameEn: 'Rook-Perch Weathered Crag',
  lore: '高寒山道旁斜耸的层理风化青灰花岗岩巨岩。风蚀刀削的岩壁覆着厚实晶白积雪与黄绿高原地衣，岩侧斜伸风干枯松残枝与鸦巢，两只乌羽高山寒鸦分别驻守岩尖与枝头张望，背阴裂隙间幽蓝寒冰荧光苔晶与旅人遗留的避风铜油灯在寒夜微明。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c10_alpine_snow_and_highland_flora',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['light', 'resource', 'clue']),
  tags: Object.freeze([
    'alpine_flora',
    'weathered_crag',
    'highland_rock',
    'crow_perch',
    'orange_lichen',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'perched_watch_crow',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.42,
    speed: 0.9,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'landmark_prop',
  footprintMeters: Object.freeze({ width: 1.72, depth: 1.48, height: 2.02 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_trail_lantern',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(48), y: wy(26), z: wz(46) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 1.06 }) }),
    }),
    Object.freeze({
      id: 'sock_frost_crystals',
      role: 'resource',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(30), y: wy(17), z: wz(47) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0, z: 1.06 }) }),
    }),
    Object.freeze({
      id: 'sock_rook_eyrie',
      role: 'clue',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 0, z: 0.85 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(30), y: wy(46), z: wz(35) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.58, y: 0, z: 1.00 }) }),
    }),
    Object.freeze({
      id: 'sock_watch_crow',
      role: 'control',
      part: 'perched_watch_crow',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: wx(12), y: wy(57), z: wz(35) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 0, z: 0.88 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'light_trail_lantern',
      kind: 'light',
      socket: 'sock_trail_lantern',
      at: Object.freeze([wx(48), wy(26), wz(46)]),
    }),
    Object.freeze({
      id: 'resource_frost_crystals',
      kind: 'resource',
      socket: 'sock_frost_crystals',
      at: Object.freeze([wx(30), wy(17), wz(47)]),
    }),
    Object.freeze({
      id: 'clue_rook_eyrie',
      kind: 'clue',
      socket: 'sock_rook_eyrie',
      at: Object.freeze([wx(30), wy(46), wz(35)]),
    }),
    Object.freeze({
      id: 'control_watch_crow',
      kind: 'control',
      socket: 'sock_watch_crow',
      node: 'perched_watch_crow',
      at: Object.freeze([wx(12), wy(57), wz(35)]),
    }),
  ]),
});

function pickGranitePaint(x, y, z) {
  const strata = Math.sin(y * 0.48 + x * 0.14 - z * 0.11);
  const vein = Math.abs(Math.sin(x * 0.27 - y * 0.33 + z * 0.19));
  const n = hash3(x, y, z);
  if (vein < 0.055 && y > 6) return QUARTZ_VEIN;
  if (strata < -0.58 || y < 5) return n < 0.45 ? GRANITE_ABYSS : GRANITE_SLATE;
  if (strata < -0.1) return n < 0.5 ? GRANITE_SLATE : GRANITE_MID;
  if (strata < 0.45) return n < 0.55 ? GRANITE_MID : GRANITE_BLUEGREY;
  return n < 0.6 ? GRANITE_BLUEGREY : GRANITE_FROST;
}

function sculptGraniteCrag(g) {
  // 1. Main slanted overhanging granite crag monolith (grounded firmly at y = 0..65)
  for (let y = 0; y <= 65; y += 1) {
    const t = y / 65;
    // Dramatic cant toward +X (overhanging prow peaking near y=46..56) and slight +Z
    const cx = 38.5 + t * 13.5 + Math.sin(t * Math.PI * 1.15) * 4.5;
    const cz = 35.5 + Math.sin(t * Math.PI * 0.9) * 2.2 - t * 1.2;

    // Stepped wind-carved strata radius profile
    const strataStep = Math.sin(y * 0.42) * 1.4 + Math.cos(y * 0.21) * 1.2;
    const rx = Math.max(4.8, (23.5 * (1 - 0.68 * Math.pow(t, 1.28))) + strataStep);
    const rz = Math.max(4.5, (20.5 * (1 - 0.65 * Math.pow(t, 1.22))) + strataStep * 0.85);

    const x0 = Math.max(2, Math.floor(cx - rx - 4));
    const x1 = Math.min(g.dimX - 3, Math.ceil(cx + rx + 4));
    const z0 = Math.max(2, Math.floor(cz - rz - 4));
    const z1 = Math.min(g.dimZ - 3, Math.ceil(cz + rz + 4));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        // Angular rock facet modulation (knife-cut edges)
        const angle = Math.atan2(dz, dx);
        const facet =
          0.11 * Math.cos(angle * 3 + y * 0.08) +
          0.07 * Math.sin(angle * 5 - y * 0.13) +
          0.04 * Math.cos(angle * 7 + y * 0.05);
        const r2 = dx * dx + dz * dz;
        if (r2 <= (1 + facet) * (1 + facet)) {
          // Carve crisp wind-erosion vertical fissure on front-west & rear faces
          const fissureFront =
            y >= 10 && y <= 50 && Math.abs((x - cx) * 0.9 + (y - 28) * 0.22 + 5) < 1.1 && z > cz + rz * 0.55;
          const fissureBack =
            y >= 12 && y <= 46 && Math.abs((x - cx) * 0.85 - (y - 26) * 0.18 - 2) < 1.1 && z < cz - rz * 0.55;
          if (!fissureFront && !fissureBack) {
            pSet(g, x, y, z, pickGranitePaint(x, y, z), MAT_STONE);
          }
        }
      }
    }
  }

  // 2. Western lower granite shoulder buttress (y = 0..42), creating a sheltered cleft
  for (let y = 0; y <= 42; y += 1) {
    const t = y / 42;
    const cx = 25.0 + t * 2.5 - Math.sin(t * Math.PI) * 1.8;
    const cz = 35.0 + Math.cos(t * Math.PI) * 1.4;
    const rx = Math.max(4.0, 14.5 * (1 - 0.62 * Math.pow(t, 1.25)) + Math.sin(y * 0.5) * 0.9);
    const rz = Math.max(4.0, 14.0 * (1 - 0.60 * Math.pow(t, 1.25)) + Math.cos(y * 0.45) * 0.9);
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const ang = Math.atan2(dz, dx);
        const fac = 0.09 * Math.sin(ang * 4 + y * 0.1);
        if (dx * dx + dz * dz <= (1 + fac) * (1 + fac)) {
          pSet(g, x, y, z, pickGranitePaint(x, y, z), MAT_STONE);
        }
      }
    }
  }

  // 3. Eastern overhanging shelf & lantern alcove pedestal (y = 0..21, z = 36..51)
  pEllipsoid(g, 48, 10, 44, 11.5, 11.0, 9.5, (x, y, z) => pickGranitePaint(x, y, z)(x, y, z), MAT_STONE);
  // Flatten top of lantern shelf cleanly at y = 20..21 so lantern rests flush
  for (let y = 21; y <= 33; y += 1) {
    for (let z = 42; z <= 52; z += 1) {
      for (let x = 44; x <= 53; x += 1) {
        if (y >= 21 && y <= 32 && x >= 45 && x <= 52 && z >= 43 && z <= 50) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Ensure solid granite base directly underneath lantern shelf down to y = 0
  pBox(g, 44, 0, 42, 53, 20, 50, (x, y, z) => pickGranitePaint(x, y, z)(x, y, z), MAT_STONE);

  // 4. Grounded talus boulders & fractured base apron fused at y = 0..10 (no disk, natural rock clusters)
  const talus = [
    [15, 4, 31, 6.2, 5.2, 5.8],
    [19, 5, 46, 6.8, 6.0, 6.2],
    [32, 4, 52, 7.2, 5.4, 5.5],
    [57, 5, 42, 7.0, 6.2, 6.4],
    [59, 4, 29, 6.5, 5.2, 5.8],
    [43, 5, 19, 7.8, 6.0, 5.8],
    [26, 4, 21, 6.4, 5.2, 5.6],
  ];
  for (const [tx, ty, tz, rx, ry, rz] of talus) {
    pEllipsoid(g, tx, ty, tz, rx, ry, rz, (x, y, z) => pickGranitePaint(x, y, z)(x, y, z), MAT_STONE);
    // Ground skirt flush to y = 0
    for (let z = Math.floor(tz - rz * 0.78); z <= Math.ceil(tz + rz * 0.78); z += 1) {
      for (let x = Math.floor(tx - rx * 0.78); x <= Math.ceil(tx + rx * 0.78); x += 1) {
        const dx = (x - tx) / (rx * 0.82);
        const dz = (z - tz) / (rz * 0.82);
        if (dx * dx + dz * dz <= 1.0) {
          for (let y = 0; y <= Math.floor(ty); y += 1) {
            pSet(g, x, y, z, pickGranitePaint(x, y, z), MAT_STONE);
          }
        }
      }
    }
  }
}

function sculptSnowAndLichen(g) {
  // Pass 1: Record surface heights of rock so snow caps do not recursively stack on snow
  const topY = new Int16Array(NX * NZ).fill(-1);
  for (let z = 0; z < NZ; z += 1) {
    for (let x = 0; x < NX; x += 1) {
      for (let y = NY - 1; y >= 0; y -= 1) {
        if (g.get(x, y, z) !== 0) {
          topY[z * NX + x] = y;
          break;
        }
      }
    }
  }

  // Pass 2: Thick crystalline snowdrifts on summit, ledges, and windward (-X/+Z) shoulders
  for (let z = 2; z < NZ - 2; z += 1) {
    for (let x = 2; x < NX - 2; x += 1) {
      const ty = topY[z * NX + x];
      if (ty < 4 || ty > 68) continue;
      // Keep lantern alcove clear of deep snow
      if (x >= 44 && x <= 53 && z >= 42 && z <= 51 && ty >= 18 && ty <= 23) continue;

      const n = hash3(x, ty, z);
      const isSummit = ty >= 56;
      const isLedge =
        ty >= 14 &&
        Math.abs(topY[z * NX + Math.min(NX - 1, x + 1)] - ty) <= 2 &&
        Math.abs(topY[Math.min(NZ - 1, z + 1) * NX + x] - ty) <= 2;
      const isWindward = x < 44 || z > 34;

      if (isSummit || (isLedge && isWindward && n > 0.22) || (ty <= 11 && n > 0.38)) {
        const thickness = isSummit ? (n > 0.5 ? 3 : 2) : isLedge ? (n > 0.45 ? 3 : 2) : 2;
        for (let dy = 1; dy <= thickness; dy += 1) {
          const sy = ty + dy;
          if (sy >= NY - 1) break;
          const snowFn = dy === 1 ? SNOW_SHADOW : dy === thickness ? SNOW_BRIGHT : SNOW_MID;
          pSet(g, x, sy, z, snowFn, MAT_STONE);
        }
      }
    }
  }

  // Pass 3: Yellow-green alpine lichen & ochre crustose lichen patches on rock waist & flanks
  const lichenClusters = [
    [22, 22, 45, 5.2, 4.2, 4.0, 'chartreuse'],
    [35, 34, 48, 5.8, 4.5, 4.0, 'ochre'],
    [54, 38, 41, 5.5, 5.0, 4.5, 'chartreuse'],
    [56, 26, 26, 5.5, 4.8, 4.5, 'ochre'],
    [34, 29, 21, 5.6, 4.6, 4.2, 'chartreuse'],
    [20, 14, 28, 4.8, 4.0, 4.2, 'moss'],
    [48, 48, 31, 4.8, 4.2, 4.2, 'ochre'],
  ];

  for (const [lx, ly, lz, rx, ry, rz, kind] of lichenClusters) {
    for (let y = Math.floor(ly - ry); y <= Math.ceil(ly + ry); y += 1) {
      for (let z = Math.floor(lz - rz); z <= Math.ceil(lz + rz); z += 1) {
        for (let x = Math.floor(lx - rx); x <= Math.ceil(lx + rx); x += 1) {
          if (x <= 1 || x >= NX - 2 || y <= 2 || y >= NY - 2 || z <= 1 || z >= NZ - 2) continue;
          if (g.get(x, y, z) === 0) continue;
          // Only recolor exposed outer granite surface voxels
          const exposed =
            g.get(x + 1, y, z) === 0 ||
            g.get(x - 1, y, z) === 0 ||
            g.get(x, y, z + 1) === 0 ||
            g.get(x, y, z - 1) === 0;
          if (!exposed) continue;
          const dx = (x - lx) / rx;
          const dy = (y - ly) / ry;
          const dz = (z - lz) / rz;
          const d2 = dx * dx + dy * dy + dz * dz;
          const n = hash3(x * 3, y * 5, z * 7);
          if (d2 <= 0.92 + n * 0.25 && n > 0.28) {
            const fn =
              kind === 'ochre'
                ? (n > 0.65 ? LICHEN_OCHRE : LICHEN_CHARTREUSE)
                : kind === 'moss'
                  ? LICHEN_MOSS
                  : (n > 0.55 ? LICHEN_CHARTREUSE : LICHEN_MOSS);
            pSet(g, x, y, z, fn, MAT_STONE);
          }
        }
      }
    }
  }
}

function sculptDeadPineSnagAndEyrie(g) {
  const barkFn = (x, y, z) => {
    const n = hash3(x, y, z);
    if (n > 0.72) return SNAG_SILVER(x, y, z);
    return n > 0.35 ? SNAG_MID(x, y, z) : SNAG_DARK(x, y, z);
  };

  // Root collar firmly embedded deep inside the western granite shoulder (x=24..34, y=32..38, z=33..39)
  pTube(g, 33, 35, 36, 25, 42, 36, 3.0, 2.6, barkFn, MAT_WOOD);
  // Main wind-twisted bough reaching outward to the kinetic crow perch at (12, 56, 35)
  pTube(g, 25, 42, 36, 18, 51, 35, 2.5, 2.1, barkFn, MAT_WOOD);
  pTube(g, 18, 51, 35, 11, 56, 35, 2.0, 1.6, barkFn, MAT_WOOD);
  // Short gnarled tip jutting slightly past the crow perch
  pTube(g, 11, 56, 35, 6, 59, 34, 1.4, 0.9, barkFn, MAT_WOOD);

  // Secondary upper forked dead limb curving toward +Z
  pTube(g, 21, 47, 36, 16, 55, 43, 1.7, 1.1, barkFn, MAT_WOOD);
  pTube(g, 16, 55, 43, 13, 60, 46, 1.0, 0.8, barkFn, MAT_WOOD);

  // Lower weathered side spur curving toward -Z
  pTube(g, 24, 43, 35, 17, 46, 27, 1.6, 1.0, barkFn, MAT_WOOD);

  // Flattened top perch pad on the branch directly under the kinetic crow at (12, 56, 35)
  pBox(g, 10, 55, 33, 14, 56, 37, barkFn, MAT_WOOD);

  // Small woven dead-twig rook eyrie nestled in the rock-and-bough crotch (x=25..34, y=42..47, z=32..40)
  for (let y = 42; y <= 46; y += 1) {
    const rad = y <= 44 ? 4.4 : 4.8;
    for (let z = 31; z <= 41; z += 1) {
      for (let x = 24; x <= 35; x += 1) {
        const dx = x - 29.5;
        const dz = z - 36.0;
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rad && (y <= 44 || d >= 2.4)) {
          pSet(g, x, y, z, (ax, ay, az) => (hash3(ax, ay, az) > 0.5 ? TWIG_NEST(ax, ay, az) : SNAG_DARK(ax, ay, az)), MAT_WOOD);
        }
      }
    }
  }
  // Light frost dusting along upper bark of main snag
  for (let x = 15; x <= 25; x += 1) {
    for (let z = 34; z <= 37; z += 1) {
      for (let y = 58; y >= 42; y -= 1) {
        if (g.get(x, y, z) !== 0) {
          if (hash3(x, y, z) > 0.48 && y + 1 < NY && x > 14) {
            pSet(g, x, y + 1, z, SNOW_MID, MAT_STONE);
          }
          break;
        }
      }
    }
  }
}

function sculptCrow(g, cx, baseY, cz, dirX = 1) {
  const featherFn = (x, y, z) => {
    const n = hash3(x, y, z);
    if (n > 0.72) return CROW_INDIGO(x, y, z);
    return n > 0.35 ? CROW_SHEEN(x, y, z) : CROW_JET(x, y, z);
  };

  // Claws & legs rooted firmly at baseY (overlapping 1 voxel below if baseY > 0)
  const legStart = Math.max(0, baseY - 1);
  pBox(g, cx - 1, legStart, cz - 1, cx - 1, baseY + 2, cz - 1, BEAK_HORN, MAT_STONE);
  pBox(g, cx + 1, legStart, cz + 1, cx + 1, baseY + 2, cz + 1, BEAK_HORN, MAT_STONE);
  // Claws gripping perch
  pBox(g, cx - 2, baseY, cz - 1, cx, baseY, cz - 1, BEAK_HORN, MAT_STONE);
  pBox(g, cx, baseY, cz + 1, cx + 2, baseY, cz + 1, BEAK_HORN, MAT_STONE);

  // Plump feathered winter torso (tilted proudly forward along dirX)
  pEllipsoid(g, cx, baseY + 5, cz, 3.6, 3.0, 2.7, featherFn, MAT_WOOD);
  // Folded layered iridescent wing shoulders
  pEllipsoid(g, cx - dirX * 0.8, baseY + 5.2, cz - 2.1, 3.2, 2.2, 1.2, CROW_INDIGO, MAT_WOOD);
  pEllipsoid(g, cx - dirX * 0.8, baseY + 5.2, cz + 2.1, 3.2, 2.2, 1.2, CROW_INDIGO, MAT_WOOD);

  // Angled tail feathers extending behind torso
  pTube(g, cx - dirX * 2.5, baseY + 4.5, cz, cx - dirX * 6.5, baseY + 2.5, cz, 1.6, 1.1, CROW_JET, MAT_WOOD);
  pBox(g, cx - dirX * 7, baseY + 2, cz - 1, cx - dirX * 5, baseY + 3, cz + 1, CROW_SHEEN, MAT_WOOD);

  // Upright alert neck & head
  pEllipsoid(g, cx + dirX * 2.4, baseY + 8.6, cz, 2.1, 2.2, 1.9, featherFn, MAT_WOOD);
  // Sharp curved rook beak
  pBox(g, cx + dirX * 4, baseY + 8, cz, cx + dirX * 6, baseY + 9, cz, BEAK_HORN, MAT_STONE);
  pSet(g, cx + dirX * 7, baseY + 8, cz, BEAK_HORN, MAT_STONE);
  // Bright glint eyes on both sides of head
  pSet(g, cx + dirX * 3, baseY + 9, cz + 2, EYE_GLINT, MAT_STONE);
  pSet(g, cx + dirX * 3, baseY + 9, cz - 2, EYE_GLINT, MAT_STONE);
}

function sculptCreviceCrystalsAndLantern(g) {
  // 1. Shaded Ice-Blue Bioluminescent Moss Crystal Clusters (emissive_rune >= 2x2x2 each)
  const crystalClusters = [
    // Front-west sheltered fissure
    { x: 30, y: 15, z: 46, h: 6 },
    // Rear shadow cleft (visible from back night camera)
    { x: 37, y: 16, z: 22, h: 6 },
    // East under-overhang niche (visible from right night camera)
    { x: 54, y: 13, z: 36, h: 5 },
  ];

  for (const c of crystalClusters) {
    // Solid granite/ice bed anchoring cluster into rock mass
    pBox(g, c.x - 2, c.y - 2, c.z - 2, c.x + 2, c.y, c.z + 2, ICE_RIM, MAT_STONE);
    // Core glowing crystal prism (3x5x3 >= 2x2x2)
    pBox(g, c.x - 1, c.y + 1, c.z - 1, c.x + 1, c.y + c.h, c.z + 1, EMISSIVE_RUNE_HEX, MAT_RUNE);
    // Secondary angled side crystal spire
    pBox(g, c.x + 1, c.y, c.z, c.x + 2, c.y + c.h - 2, c.z + 1, EMISSIVE_RUNE_HEX, MAT_RUNE);
    pBox(g, c.x - 2, c.y, c.z - 1, c.x - 1, c.y + c.h - 3, c.z, ICE_RIM, MAT_STONE);
  }

  // 2. Traveler's Sheltered Weathered Brass Storm Lantern on east alcove shelf (x=46..51, y=21..31, z=44..49)
  const lx = 48;
  const ly = 21;
  const lz = 46;
  // Brass pedestal foot flush on y=21 granite shelf
  pBox(g, lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, BRASS_DARK, MAT_METAL);
  pBox(g, lx - 2, ly + 2, lz - 2, lx + 2, ly + 2, lz + 2, BRASS_AGED, MAT_METAL);
  // Warm glowing lantern flame core (3x5x3 emissive_glow)
  pBox(g, lx - 1, ly + 3, lz - 1, lx + 1, ly + 7, lz + 1, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Four corner brass storm-guard struts
  for (const ox of [-2, 2]) {
    for (const oz of [-2, 2]) {
      pBox(g, lx + ox, ly + 2, lz + oz, lx + ox, ly + 8, lz + oz, BRASS_BRIGHT, MAT_METAL);
    }
  }
  // Stepped domed brass storm hood & hanging bail ring
  pBox(g, lx - 2, ly + 8, lz - 2, lx + 2, ly + 8, lz + 2, BRASS_AGED, MAT_METAL);
  pBox(g, lx - 1, ly + 9, lz - 1, lx + 1, ly + 9, lz + 1, BRASS_BRIGHT, MAT_METAL);
  pBox(g, lx, ly + 10, lz - 1, lx, ly + 10, lz + 1, BRASS_DARK, MAT_METAL);
}

function buildCragGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  sculptGraniteCrag(g);
  sculptSnowAndLichen(g);
  sculptDeadPineSnagAndEyrie(g);

  // Find solid summit surface under pinnacle crow at (51, *, 35)
  let summitY = 66;
  for (let y = NY - 1; y >= 50; y -= 1) {
    if (g.get(51, y, 35) !== 0) {
      summitY = y + 1;
      break;
    }
  }
  // Static pinnacle crow perched atop the overhanging granite peak
  sculptCrow(g, 51, summitY, 35, 1);

  sculptCreviceCrystalsAndLantern(g);
  return g;
}

function buildKineticWatchCrowChild(lodStep) {
  const cg = new VoxelCraftGrid(18, 16, 12, { voxelSizeMeters: VS });
  // Sculpt the scanning crow at local baseY = 0 so localMinY === 0 (zero double-offset)
  sculptCrow(cg, 9, 0, 6, -1);

  const meshed = cg.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });

  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'perched_watch_crow',
    position: { x: wx(12), y: wy(57), z: wz(35) },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildCragGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildKineticWatchCrowChild(lodStep),
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
