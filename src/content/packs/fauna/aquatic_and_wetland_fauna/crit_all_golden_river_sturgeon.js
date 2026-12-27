/**
 * @file src/content/packs/fauna/aquatic_and_wetland_fauna/crit_all_golden_river_sturgeon.js
 * Riverine armored fish: Golden River Sturgeon (`crit_all_golden_river_sturgeon`).
 * Biome targets: `alluvial`, `windward_meadows`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Ancient pentagonal armored freshwater sturgeon (`serpentine_aquatic`, 7 bones:
 *   `root`, `body`, `head`, `tail_0`, `tail_1`, `fin_l`, `fin_r`).
 * - Bronze-olive ganoid carapace (`scale`) armed with 5 longitudinal rows of
 *   pale golden-ivory diamond scutes (`glaze` highlight crests on dorsal ridge).
 * - Flattened shovel-shaped rostrum/snout bearing 4 hanging sensitive golden-cream
 *   barbels (2 voxels thick for unbroken LOD1 survival), ventral protruding mouth,
 *   gill opercula seams, and symmetric golden-ringed eyes (`eye_cornea`).
 * - Sweeping heterocercal forked shark-like tail fin (`tail_1`) & paddle pectoral fins.
 * - Ventral belly armor grounded 2 voxels thick at y = 0..1 for LOD0 & LOD1 stability.
 * - 9 drawCalls (<= 12), zero `matte_voxel` vertices.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_all_golden_river_sturgeon';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_aquatic_and_wetland_fauna';
export const BIOME_ID = 'alluvial';
export const VOXEL_SIZE = 0.009;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'special',
  'attack',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  oliveDeep: 0x262417,
  oliveDark: 0x3b3822,
  oliveMid: 0x524e30,
  oliveWarm: 0x6b6339,
  bronzeLight: 0x857842,
  scuteEdge: 0x9e823c,
  scuteGold: 0xc29e4c,
  scuteBright: 0xdec06c,
  scuteIvory: 0xf0dba0,
  bellyCream: 0xdfd0ad,
  bellySand: 0xc4b086,
  bellyShade: 0xa18f68,
  gillShadow: 0x1a1911,
  mouthTan: 0x7a6544,
  barbelBase: 0xb59155,
  barbelTip: 0xe3ca92,
  finDark: 0x3d3822,
  finMid: 0x645b33,
  finRayGold: 0x9c8647,
  finEdgePale: 0xb8a875,
  eyeGold: 0xe3b134,
  eyePupil: 0x14120f,
  eyeGlint: 0xfff9de,
});

const SHADE_OLIVE = paint('ashlar', PAL.oliveMid, { variance: 0.06 });
const SHADE_SCUTE_GLAZE = paint('plaster', PAL.scuteBright, { variance: 0.05 });

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeSemanticPart(kernel, defaultMat) {
  kernel.bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const anchor = pivot.map((v, i) => v - lo[i]);
    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const point = (x, y, z, color, mat = defaultMat) => {
        if (color == null) return;
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= g.dimX || iy >= g.dimY || iz >= g.dimZ) return;
        const c = typeof color === 'function' ? color(Math.round(x), Math.round(y), Math.round(z)) : color;
        if (c == null) return;
        g.set(ix, iy, iz, c, mat);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = defaultMat) => {
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
              const nx = (x - cx) / Math.max(0.5, rx);
              const ny = (y - cy) / Math.max(0.5, ry);
              const nz = (z - cz) / Math.max(0.5, rz);
              if (nx * nx + ny * ny + nz * nz > 1.0) continue;
              const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
              if (res == null) continue;
              if (typeof res === 'object' && 'color' in res) {
                point(x, y, z, res.color, res.mat || mat);
              } else {
                point(x, y, z, res, mat);
              }
            }
          }
        }
      };
      const rod = (nodes, shadeFn, mat = defaultMat) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ir = Math.ceil(r);
            for (let dz = -ir; dz <= ir; dz++) {
              for (let dy = -ir; dy <= ir; dy++) {
                for (let dx = -ir; dx <= ir; dx++) {
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.16) {
                    const wx = Math.round(px + dx);
                    const wy = Math.round(py + dy);
                    const wz = Math.round(pz + dz);
                    const res = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                    if (res == null) continue;
                    if (typeof res === 'object' && 'color' in res) {
                      point(wx, wy, wz, res.color, res.mat || mat);
                    } else {
                      point(wx, wy, wz, res, mat);
                    }
                  }
                }
              }
            }
          }
        }
      };
      drawFn({ point, ellipsoid, rod, grid: g });
    });
  };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.2,
  nightGlow: 0.05,
  moodTint: 'river_bronze',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.063, 0.0, 0.054]),
      max: Object.freeze([-0.045, 0.018, 0.072]),
    }),
    center: Object.freeze([-0.054, 0.009, 0.063]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#e3b134',
    eyelidHex: '#3b3822',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.045, 0.0, 0.054]),
      max: Object.freeze([0.063, 0.018, 0.072]),
    }),
    center: Object.freeze([0.054, 0.009, 0.063]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#e3b134',
    eyelidHex: '#3b3822',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'acipenserid_sturgeon',
  archetype: 'serpentine_aquatic',
  intelligenceTier: 'Low',
  dignityTier: 'AncientStately',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'golden_river_sturgeon',
  speciesClade: 'acipenserid_sturgeon',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#14120f', eyelidHex: '#3b3822' },
    mouth: { bone: 'head', lipHex: '#7a6544', backingHex: '#1a1911' },
    overlays: { eyeGlow01: 0.04, eyeGlowHex: '#e3b134' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'forage',
  strideHz: 1.3,
  breathHz: 0.55,
  breath: 0.012,
  sway: 0.045,
  tailLag: 0.72,
  crestLag: 0.08,
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['forage_silt', 'glide', 'doze', 'flee_panic']),
  anatomicalPreset: 'fish',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildDiamondScute(cx, cy, cz, dirX, dirY, point) {
  // Raised keeled golden diamond bony plate with glossy river sheen
  point(cx, cy, cz, SHADE_SCUTE_GLAZE(Math.abs(cx), cy, cz), 'glaze');
  point(cx, cy, cz - 1, PAL.scuteGold, 'scale');
  point(cx, cy, cz + 1, PAL.scuteIvory, 'glaze');
  if (dirY > 0) {
    point(cx, cy + 1, cz, PAL.scuteIvory, 'glaze');
    point(cx, cy + 1, cz - 1, PAL.scuteBright, 'scale');
    point(cx - 1, cy, cz, PAL.scuteEdge, 'scale');
    point(cx + 1, cy, cz, PAL.scuteEdge, 'scale');
  } else {
    point(cx + dirX, cy, cz, PAL.scuteIvory, 'glaze');
    point(cx, cy - 1, cz, PAL.scuteEdge, 'scale');
    point(cx, cy + 1, cz, PAL.scuteEdge, 'scale');
  }
}

function buildPectoralFin(sideSign, point) {
  // Broad low-set paddle pectoral fin with smooth radiating golden rays from shoulder root
  for (let z = 0; z <= 11; z++) {
    const t = z / 11; // 0 = rear tip, 1 = leading armored edge
    const xStart = 6;
    const xSpan = Math.round(7.5 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.85) * 6.5);
    const yBase = Math.round(2.1 + t * 0.9);
    for (let ax = xStart; ax <= xStart + xSpan; ax++) {
      const u = (ax - xStart) / Math.max(1, xSpan);
      const rayAngle = Math.atan2(11.5 - z, Math.max(0.5, ax - 5.0));
      const isLead = t > 0.80;
      const isRay = Math.sin(rayAngle * 10.0) > 0.35;
      const isMargin = u > 0.85 || t < 0.14;
      let col = PAL.finMid;
      if (isLead) col = u < 0.55 ? PAL.scuteGold : PAL.bronzeLight;
      else if (isMargin) col = PAL.finEdgePale;
      else if (isRay) col = PAL.finRayGold;
      else col = PAL.finDark;
      const wx = sideSign * ax;
      const yOff = u > 0.65 ? -1 : 0;
      // 2-voxel thick sturdy fin plane so LOD1 keeps paddle wings whole
      point(wx, Math.max(0, yBase + yOff), z, PAL.finDark, 'scale');
      point(wx, Math.max(1, yBase + 1 + yOff), z, col, 'scale');
    }
  }
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'scale');

  // 1. BODY (pentagonal armored bronze-olive hull, 5 golden diamond scute rows & sickle dorsal fin)
  part('body', 'root', [0, 6, 0], [-10, 0, -16], [10, 18, 16], ({ point }) => {
    for (let z = -15; z <= 14; z++) {
      const t = (z + 15) / 29;
      const rx = 4.2 + Math.sin(Math.pow(t, 0.82) * Math.PI) * 3.8;
      const ryTop = 4.8 + Math.sin(t * Math.PI) * 3.4;
      const yTop = Math.round(5.4 + ryTop);
      for (let y = 0; y <= yTop; y++) {
        // Pentagonal armored sturgeon cross-section: flat ventral floor tapering to gabled spine!
        let hw = rx;
        if (y >= 5) {
          const roofT = (y - 5) / Math.max(1, yTop - 5);
          hw = rx * (1.0 - roofT * 0.72);
        } else if (y === 0) {
          hw = Math.max(2, rx * 0.72);
        }
        const iHw = Math.round(hw);
        for (let x = -iHw; x <= iHw; x++) {
          const ax = Math.abs(x);
          const isEdge = ax === iHw || y === yTop || y === 0;
          if (!isEdge && y < yTop - 1 && ax < iHw - 1 && z > -14 && z < 13) continue;
          const n = hash3(ax, y, z);
          let col = SHADE_OLIVE(ax, y, z);
          if (y <= 1) col = n > 0.45 ? PAL.bellyCream : PAL.bellySand;
          else if (y === 2) col = ax >= iHw - 1 ? PAL.bellyShade : PAL.bellySand;
          else if (y >= yTop - 1) col = n > 0.55 ? PAL.oliveDeep : PAL.oliveDark;
          else if (ax >= iHw - 1 && y >= 4 && y <= 6) col = PAL.oliveWarm;
          else if (n > 0.65) col = PAL.bronzeLight;
          point(x, y, z, col, 'scale');
        }
      }
    }

    // 1. Dorsal ridge row of gleaming diamond bony scutes
    for (let z = -11; z <= 11; z += 5) {
      const t = (z + 15) / 29;
      const yPeak = Math.round(5.4 + (4.8 + Math.sin(t * Math.PI) * 3.4));
      buildDiamondScute(0, yPeak, z, 0, 1, point);
    }

    // 2-3. Bilateral upper-lateral golden diamond scute rows
    // 4-5. Bilateral ventrolateral lower scute rows framing cream belly
    for (const s of [-1, 1]) {
      for (let z = -12; z <= 10; z += 5) {
        const t = (z + 15) / 29;
        const rx = Math.round(4.2 + Math.sin(Math.pow(t, 0.82) * Math.PI) * 3.8);
        buildDiamondScute(s * Math.max(3, rx - 1), 6, z, s, 0, point);
        point(s * Math.max(3, rx), 3, z + 1, PAL.scuteGold, 'scale');
        point(s * Math.max(3, rx), 3, z + 2, PAL.scuteIvory, 'glaze');
        point(s * Math.max(3, rx), 2, z + 1, PAL.scuteEdge, 'scale');
      }
    }

    // Compact paired ventral pelvic fins flanking rear underside
    for (const s of [-1, 1]) {
      for (let z = -11; z <= -7; z++) {
        const span = 5 + Math.round((z + 11) * 0.4);
        for (let ax = 4; ax <= span; ax++) {
          point(s * ax, 0, z, PAL.finDark, 'scale');
          point(s * ax, 1, z, ax === span ? PAL.finEdgePale : PAL.finRayGold, 'scale');
        }
      }
    }

    // Sweeping sickle dorsal fin tucked aft along spine ridge (2 voxels thick)
    for (let y = 10; y <= 16; y++) {
      const ft = (y - 10) / 6;
      const zFront = Math.round(-7 - ft * 5.2);
      const zBack = Math.round(-15 + ft * 0.8);
      for (let z = zBack; z <= zFront; z++) {
        const col = z === zFront ? PAL.scuteGold : (y === 16 || z === zBack ? PAL.finEdgePale : (z % 2 === 0 ? PAL.finRayGold : PAL.finMid));
        point(0, y, z, col, 'scale');
        point(-1, y, z, z === zFront ? PAL.scuteEdge : PAL.finDark, 'scale');
      }
    }
  });

  // 2. HEAD (armored dermal shield, gill opercula, shovel rostrum, 4 curved barbels & symmetric eyes)
  part('head', 'body', [0, 6, 13], [-10, 0, 10], [10, 14, 34], ({ ellipsoid, rod, point }) => {
    // Broad armored bony cephalic shield tapering forward into skull
    for (let z = 12; z <= 22; z++) {
      const t = (z - 12) / 10;
      const rx = 6.2 - t * 1.4;
      const ry = 4.6 - t * 1.3;
      const cy = 5.4 - t * 0.6;
      ellipsoid(0, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
        const ax = Math.abs(x);
        if (ny < -0.35) return PAL.bellyCream;
        if (zz === 13 && ax >= 5) return PAL.gillShadow;
        if (zz === 16 && y >= 7 && ax <= 3) return PAL.scuteGold;
        if (ny > 0.55) return hash3(ax, y, zz) > 0.52 ? PAL.oliveDark : PAL.bronzeLight;
        return SHADE_OLIVE(ax, y, zz);
      }, 'scale');
    }

    // Flattened iconic shovel-like sturgeon rostrum/snout (`z = 22..32`)
    for (let z = 22; z <= 32; z++) {
      const t = (z - 22) / 10;
      const hw = Math.max(1, Math.round(4.6 * (1 - t * 0.68)));
      const yTop = Math.round(6.6 - t * 2.2);
      const yBot = t > 0.72 ? 3 : 2;
      for (let x = -hw; x <= hw; x++) {
        const ax = Math.abs(x);
        for (let y = yBot; y <= yTop; y++) {
          let col = PAL.oliveMid;
          if (y === yBot) col = PAL.bellyCream;
          else if (y === yTop && ax === 0) col = PAL.scuteBright;
          else if (ax === hw || z >= 31) col = PAL.bronzeLight;
          else if (hash3(ax, y, z) > 0.6) col = PAL.oliveWarm;
          point(x, y, z, col, 'scale');
        }
      }
    }

    // Subtle protruding ventral subterminal sturgeon mouth cavity
    for (let x = -3; x <= 3; x++) {
      point(x, 1, 19, PAL.gillShadow, 'scale');
      point(x, 1, 20, PAL.mouthTan, 'scale');
      point(x, 1, 21, PAL.mouthTan, 'scale');
      point(x, 2, 19, PAL.bellyShade, 'scale');
    }

    // Four hanging sensitive golden-cream barbels (2 voxels thick for crisp LOD1 survival!)
    for (const s of [-1, 1]) {
      // Outer pair anchored at (s*3.5, 2.5, 25)
      rod([
        [s * 3.5, 2.8, 25.0, 1.05],
        [s * 4.4, 1.4, 24.4, 0.95],
        [s * 4.8, 0.4, 23.6, 0.95],
      ], (_x, y, _z, t) => (t > 0.6 ? PAL.barbelTip : PAL.barbelBase), 'scale');

      // Inner pair anchored slightly further forward at (s*1.8, 2.6, 27.5)
      rod([
        [s * 1.8, 2.8, 27.4, 1.05],
        [s * 2.0, 1.3, 26.8, 0.95],
        [s * 2.0, 0.3, 26.0, 0.95],
      ], (_x, y, _z, t) => (t > 0.6 ? PAL.barbelTip : PAL.barbelBase), 'scale');

      // Curved bronze operculum gill flap crest & dark shadow seam
      for (let y = 3; y <= 7; y++) {
        point(s * 6, y, 14, PAL.scuteEdge, 'scale');
        point(s * 6, y, 13, PAL.gillShadow, 'scale');
      }

      // Armored supraorbital brow ridge & symmetric golden lateral eyes (`eye_cornea`)
      // Keep brow inset at s*5 so golden iris at s*6 shines cleanly un-shadowed on both sides at LOD1!
      for (let z = 18; z <= 21; z++) {
        point(s * 4, 8, z, PAL.oliveDeep, 'scale');
        point(s * 5, 8, z, PAL.scuteGold, 'scale');
      }
      for (let y = 6; y <= 7; y++) {
        for (let z = 18; z <= 19; z++) {
          const isGlint = y === 7 && z === 19;
          const isPupil = y === 7 && z === 18;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : 0xf5c838;
          point(s * 5, y, z, col, 'eye_cornea');
          point(s * 6, y, z, col, 'eye_cornea');
        }
      }
    }
  });

  // 3. TAIL_0 (tapering armored caudal peduncle continuing scute rows + anal fin)
  part('tail_0', 'body', [0, 6, -14], [-6, 0, -28], [6, 14, -12], ({ ellipsoid, point }) => {
    for (let z = -27; z <= -13; z++) {
      const t = (z + 27) / 14;
      const rx = 2.0 + t * 2.4;
      const ry = 2.1 + t * 2.6;
      const cy = 5.4 + t * 0.6;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.35) return PAL.bellySand;
        if (ny > 0.55) return PAL.oliveDark;
        return SHADE_OLIVE(Math.abs(x), y, zz);
      }, 'scale');
    }

    // Continuing dorsal diamond scutes across caudal peduncle (thick glaze crest survives LOD1)
    buildDiamondScute(0, 9, -17, 0, 1, point);
    buildDiamondScute(0, 8, -22, 0, 1, point);
    point(-1, 9, -17, PAL.scuteIvory, 'glaze');
    point(-1, 9, -18, PAL.scuteBright, 'glaze');
    for (const s of [-1, 1]) {
      point(s * 3, 5, -18, PAL.scuteGold, 'scale');
      point(s * 3, 5, -19, PAL.scuteIvory, 'glaze');
      point(s * 2, 5, -23, PAL.scuteGold, 'scale');
    }

    // Compact rear anal fin tucked under peduncle (2 voxels thick)
    for (let y = 0; y <= 3; y++) {
      const zFront = -18 - (3 - y);
      const zBack = -24 + Math.floor((3 - y) * 0.5);
      for (let z = zBack; z <= zFront; z++) {
        const col = y === 0 ? PAL.finEdgePale : (z === zFront ? PAL.finRayGold : PAL.finMid);
        point(0, y, z, col, 'scale');
        point(-1, y, z, PAL.finDark, 'scale');
      }
    }
  });

  // 4. TAIL_1 (iconic heterocercal forked sturgeon caudal fin — sturdy 2-vox thick throughout!)
  part('tail_1', 'tail_0', [0, 6, -26], [-3, 0, -45], [3, 19, -24], ({ point }) => {
    // Sweeping shark-like arched upper caudal lobe
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const cz = Math.round(-25 - u * 18);
      const yTop = Math.round(7.4 + Math.pow(u, 0.88) * 10.6);
      const lobeDepth = Math.max(2, Math.round(5.4 - u * 3.4));
      for (let y = yTop - lobeDepth; y <= yTop; y++) {
        if (y < 0) continue;
        const isSpine = y >= yTop - 1;
        const isTrailing = y === yTop - lobeDepth;
        const col = isSpine
          ? (u > 0.65 ? PAL.scuteGold : PAL.oliveDark)
          : isTrailing
            ? PAL.finEdgePale
            : (s % 2 === 0 ? PAL.finRayGold : PAL.finMid);
        point(0, y, cz, col, 'scale');
        point(-1, y, cz, isSpine ? PAL.scuteEdge : PAL.finDark, 'scale');
      }
    }
    // Compact pointed lower fork lobe using continuous integer Z columns (zero detached gaps!)
    for (let cz = -24; cz >= -34; cz--) {
      const u = (-24 - cz) / 10.0;
      const yTop = Math.round(7.0 - u * 4.8);
      const yBot = Math.max(0, Math.round(3.8 - u * 3.8));
      const yLo = Math.min(yBot, yTop - 1);
      for (let y = yLo; y <= Math.max(yLo + 1, yTop); y++) {
        if (y < 0) continue;
        const col = y === yLo ? PAL.finEdgePale : ((-cz) % 2 === 0 ? PAL.finRayGold : PAL.finMid);
        point(0, y, cz, col, 'scale');
        point(-1, y, cz, PAL.finDark, 'scale');
      }
    }
  });

  // 5-6. BROAD ARMORED PECTORAL PADDLE FINS
  part('fin_l', 'body', [-7, 4, 10], [-21, 0, -2], [-5, 7, 13], ({ point }) => {
    buildPectoralFin(-1, point);
  });
  part('fin_r', 'body', [7, 4, 10], [5, 0, -2], [21, 7, 13], ({ point }) => {
    buildPectoralFin(1, point);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isSwim = act === 'walk' || act === 'run' || act === 'swim';
    const freq = act === 'run' ? 6.2 : isSwim ? 3.5 : 1.75;
    const body = handle.joints.body;
    const head = handle.joints.head;
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    const finL = handle.joints.fin_l;
    const finR = handle.joints.fin_r;
    if (body) {
      body.rotation.y = (isSwim ? 0.11 : 0.045) * Math.sin(t * freq);
      body.rotation.z = 0.028 * Math.sin(t * (freq * 0.5));
    }
    if (head) {
      head.rotation.y = -(isSwim ? 0.12 : 0.06) * Math.sin(t * freq - 0.35);
      head.rotation.x = act === 'special' ? 0.14 * Math.sin(t * 2.5) : 0.025 * Math.sin(t * 1.4);
    }
    if (tail0) {
      tail0.rotation.y = (isSwim ? 0.28 : 0.13) * Math.sin(t * freq - 0.95);
    }
    if (tail1) {
      tail1.rotation.y = (isSwim ? 0.42 : 0.20) * Math.sin(t * freq - 1.75);
    }
    const scull = (isSwim ? 0.20 : 0.09) * Math.sin(t * freq + 0.6);
    if (finL) {
      finL.rotation.z = -scull;
      finL.rotation.y = 0.10 * Math.cos(t * freq);
    }
    if (finR) {
      finR.rotation.z = scull;
      finR.rotation.y = -0.10 * Math.cos(t * freq);
    }
    return res;
  };
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  const handle = buildVisual(ctx);
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId: ASSET_ID,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.1845, y: 0.0, z: -0.342 }),
  max: Object.freeze({ x: 0.1845, y: 0.171, z: 0.342 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '金甲河鲟',
    nameEn: 'Golden River Sturgeon',
    lore: '栖息于冲积大河深潭与风草溪湾的古老铠鱼，青铜橄榄脊背排布五列淡金菱形骨板，铲吻下垂四根灵敏触须，歪尾高扬如旗。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'small_fauna', 'river', 'sturgeon', 'fish', 'alluvial', 'windward_meadows', 'aquatic']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.68,
    rigCategory: 'serpentine_aquatic',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.lore`,
  name: '金甲河鲟',
  nameEn: 'Golden River Sturgeon',
  lore: '栖息于冲积大河深潭与风草溪湾的古老铠鱼，青铜橄榄脊背排布五列淡金菱形骨板，铲吻下垂四根灵敏触须，歪尾高扬如旗。',
  category: 'fauna',
  subCategory: 'riverine_armored_sturgeon',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'small_fauna', 'river', 'sturgeon', 'fish', 'alluvial', 'windward_meadows', 'aquatic']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  buildAtomicBuffers,
  createInstance,
});

export default ASSET_ENTRY;
