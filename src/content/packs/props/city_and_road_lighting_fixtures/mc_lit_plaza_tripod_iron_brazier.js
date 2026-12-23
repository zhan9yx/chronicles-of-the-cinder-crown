/**
 * @file mc_lit_plaza_tripod_iron_brazier.js
 * Standing tripod hammered-iron plaza brazier with splayed claw feet,
 * riveted iron ring collar, fluted shallow bowl, and DRY glowing ember bed.
 * ZERO static flame or smoke voxel blobs; VFX plume binds to vfxAnchors.
 */
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_plaza_tripod_iron_brazier';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'tripod_brazier_ember_bed',
    position: [0.0, 1.375, 0.0],
    colorHex: 0xff8a30,
    radiusM: 9.0,
    energy: 2.6,
    flickerMode: 'brazier_fire',
  }),
]);
export const vfxAnchors = Object.freeze([
  Object.freeze({
    id: 'brazier_fire_plume',
    kind: 'fire_plume',
    position: Object.freeze([0, 1.40, 0]),
    radiusM: 0.35,
  }),
]);

const MAT_LIST = Object.freeze(['iron', 'forged_metal', 'brass', 'stone', 'emissive_rune']);

const COL_IRON_HAMMERED = 0x2a2d33;
const COL_IRON_BAND = 0x3b4048;
const COL_IRON_HIGHLIGHT = 0x525864;
const COL_BRASS_STUD = 0xc99c47;
const COL_ASH_STONE = 0x45403d;
const COL_CHARCOAL_DARK = 0x1e1d1c;
const COL_EMBER_DEEP = 0xd44515;
const COL_EMBER_BRIGHT = 0xff8a24;
const COL_EMBER_CORE = 0xffd25e;

function drawStrutThick(g, p0, p1, radius, matKey, baseHex) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz), 1) * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = p0[0] + dx * t;
    const y = p0[1] + dy * t;
    const z = p0[2] + dz * t;
    const col = shadeColorHex(baseHex, 0.88 + 0.18 * t);
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    for (let ox = -radius; ox <= radius; ox += 1) {
      for (let oz = -radius; oz <= radius; oz += 1) {
        if (ox * ox + oz * oz <= radius * radius + 0.35) {
          g.set(ix + ox, iy, iz + oz, col, matKey);
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const vs = voxelSizeMeters;
  // ~1.45m tall => 58 voxels high (y = 0..57)
  const g = new VoxelCraftGrid(38, 62, 38, {
    voxelSizeMeters: vs,
    materialKeys: [...MAT_LIST],
  });
  const cx = 19;
  const cz = 19;

  // 1. Three splayed hammered-iron tripod legs with claw feet (0, 120, 240 deg)
  const legAngles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
  for (const ang of legAngles) {
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);

    // Claw foot resting flat on y = 0..2
    const footR = 14.5;
    const fx = cx + cos * footR;
    const fz = cz + sin * footR;
    g.box(Math.round(fx) - 2, 0, Math.round(fz) - 2, Math.round(fx) + 2, 1, Math.round(fz) + 2, COL_IRON_HAMMERED, 'iron');
    // Three splayed iron toes on the claw foot
    for (const toeOff of [-0.45, 0, 0.45]) {
      const ta = ang + toeOff;
      const tx = Math.round(fx + Math.cos(ta) * 2.2);
      const tz = Math.round(fz + Math.sin(ta) * 2.2);
      g.set(tx, 0, tz, COL_IRON_HIGHLIGHT, 'forged_metal');
      g.set(tx, 1, tz, COL_IRON_BAND, 'iron');
    }

    // Leg curve: wide base -> inward waist at collar -> flared cradle up to bowl rim
    const pFoot = [fx, 1, fz];
    const pKnee = [cx + cos * 11.2, 16, cz + sin * 11.2];
    const pWaist = [cx + cos * 8.2, 36, cz + sin * 8.2];
    const pRim = [cx + cos * 13.5, 48, cz + sin * 13.5];

    drawStrutThick(g, pFoot, pKnee, 1, 'forged_metal', COL_IRON_HAMMERED);
    drawStrutThick(g, pKnee, pWaist, 1, 'forged_metal', COL_IRON_BAND);
    drawStrutThick(g, pWaist, pRim, 1, 'iron', COL_IRON_BAND);

    // Forged scroll knuckle cap at upper bowl support
    const kx = Math.round(cx + cos * 14.2);
    const kz = Math.round(cz + sin * 14.2);
    g.box(kx - 1, 47, kz - 1, kx + 1, 49, kz + 1, COL_IRON_HIGHLIGHT, 'forged_metal');
    g.set(kx, 48, kz, COL_BRASS_STUD, 'brass');

    // Lower radial stretcher brace to center hub at y = 15
    drawStrutThick(g, pKnee, [cx, 15, cz], 1, 'iron', COL_IRON_HAMMERED);
  }

  // Central decorative iron hub finial & stretcher ring at y = 14..17
  for (let y = 13; y <= 17; y += 1) {
    const rad = y === 15 ? 3 : 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (dx * dx + dz * dz <= rad * rad + 0.5) {
          g.set(cx + dx, y, cz + dz, y === 15 ? COL_BRASS_STUD : COL_IRON_BAND, y === 15 ? 'brass' : 'forged_metal');
        }
      }
    }
  }
  g.set(cx, 12, cz, COL_IRON_HIGHLIGHT, 'forged_metal');
  g.set(cx, 18, cz, COL_IRON_HIGHLIGHT, 'forged_metal');

  // 2. Heavy riveted iron ring collar binding all 3 legs at y = 34..37
  for (let y = 34; y <= 37; y += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 7.0 && d <= 9.6) {
          const isStud = y === 35 && d >= 8.7 && ((Math.round((Math.atan2(dz, dx) + Math.PI) * 6 / Math.PI) % 2) === 0);
          g.set(cx + dx, y, cz + dz, isStud ? COL_BRASS_STUD : COL_IRON_BAND, isStud ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // 3. Fluted shallow hammered-iron fire bowl (y = 39..55)
  const bowlProfile = [
    { y: 39, r: 5.5, t: 5.5 },
    { y: 40, r: 7.5, t: 3.0 },
    { y: 41, r: 9.0, t: 2.5 },
    { y: 42, r: 10.2, t: 2.2 },
    { y: 43, r: 11.2, t: 2.0 },
    { y: 44, r: 12.0, t: 2.0 },
    { y: 45, r: 12.8, t: 2.0 },
    { y: 46, r: 13.4, t: 2.0 },
    { y: 47, r: 13.9, t: 2.0 },
    { y: 48, r: 14.3, t: 2.0 },
    { y: 49, r: 14.7, t: 2.0 },
    { y: 50, r: 15.0, t: 2.0 },
    { y: 51, r: 15.4, t: 2.2 },
    { y: 52, r: 15.9, t: 2.4 },
    { y: 53, r: 16.4, t: 2.6 },
    { y: 54, r: 16.6, t: 2.5 },
  ];

  for (const row of bowlProfile) {
    const rMax = Math.ceil(row.r + 1.5);
    for (let dx = -rMax; dx <= rMax; dx += 1) {
      for (let dz = -rMax; dz <= rMax; dz += 1) {
        const d = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        // Subtle 12-lobe exterior fluting on lower/mid bowl
        const flute = row.y >= 41 && row.y <= 51 ? Math.cos(theta * 12) * 0.48 : 0;
        const outerR = row.r + flute;
        const innerR = Math.max(0, row.r - row.t);
        if (d <= outerR && d >= innerR) {
          const isRim = row.y >= 53;
          const mat = isRim ? 'forged_metal' : 'iron';
          const base = isRim ? COL_IRON_HIGHLIGHT : COL_IRON_HAMMERED;
          const shade = shadeColorHex(base, 0.88 + (row.y - 39) * 0.012);
          g.set(cx + dx, row.y, cz + dz, shade, mat);
        }
      }
    }
  }

  // Brass rivet studs evenly around rolled upper bowl rim (y = 53)
  for (let s = 0; s < 12; s += 1) {
    const a = (s * 2 * Math.PI) / 12;
    const rx = Math.round(cx + Math.cos(a) * 16.4);
    const rz = Math.round(cz + Math.sin(a) * 16.4);
    g.set(rx, 53, rz, COL_BRASS_STUD, 'brass');
  }

  // 4. DRY glowing charcoal & ember bed inside bowl (ZERO static flame/smoke blobs!)
  for (let dx = -14; dx <= 14; dx += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 13.8) {
        // Mound slightly higher in center but stays cleanly inside/below rim (max y=55)
        const hNorm = Math.max(0, 1 - (d / 14.0) * (d / 14.0));
        const topY = Math.round(50 + hNorm * 4.5);
        for (let y = 48; y <= topY; y += 1) {
          const hash = ((dx * 37 + dz * 91 + y * 17) & 15) / 15;
          if (y === topY) {
            if (d < 5.5 && hash > 0.25) {
              g.set(cx + dx, y, cz + dz, hash > 0.65 ? COL_EMBER_CORE : COL_EMBER_BRIGHT, 'emissive_rune');
            } else if (d < 10.5 && hash > 0.42) {
              g.set(cx + dx, y, cz + dz, hash > 0.7 ? COL_EMBER_BRIGHT : COL_EMBER_DEEP, 'emissive_rune');
            } else if (hash > 0.55) {
              g.set(cx + dx, y, cz + dz, COL_CHARCOAL_DARK, 'iron');
            } else {
              g.set(cx + dx, y, cz + dz, COL_ASH_STONE, 'stone');
            }
          } else {
            g.set(cx + dx, y, cz + dz, d < 10 ? COL_EMBER_DEEP : COL_CHARCOAL_DARK, d < 10 ? 'emissive_rune' : 'iron');
          }
        }
      }
    }
  }

  // A few crisp charred iron fuel lumps resting flat on the ember bed (no vertical flame!)
  const chunks = [
    [-3, 55, -2, 2, 1],
    [4, 54, 1, 2, 1],
    [-1, 55, 3, 1, 2],
    [2, 54, -4, 2, 1],
  ];
  for (const [ox, oy, oz, sx, sz] of chunks) {
    g.box(cx + ox, oy, cz + oz, cx + ox + sx - 1, oy, cz + oz + sz - 1, COL_CHARCOAL_DARK, 'iron');
  }

  g.pruneFloatingVoxels();

  return buildCraftAssetHandle(id, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.09,
  });
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});
