/**
 * @file src/content/packs/fauna/insectoid_and_arachnid_swarm/crt_forest_giant_lunar_silk_moth.js
 * Whispering Forest nocturnal giant insectoid guardian for `whispering_forest`:
 *   Giant Lunar Silk-Moth (~2.40m wingspan x 1.60m tall x 1.15m deep).
 *
 * Sculptural anatomy:
 * - Grounded mossy ancient-bark pedestal (`pedestal`, `timber` + `endgrain`
 *   cut burl + `foliage` moss shelf + faint pale-emerald spore glow beads,
 *   broad flared roots grounded solidly at `y = 0..2`, `minY === 0` at LOD0 & LOD1).
 * - Plush ivory-silver furred moth thorax (`torso`, `fur`) gripping the bark
 *   crest tightly via six hooked chitin legs (`scale`).
 * - Tapered velvet-indigo & cream-striped fuzzy abdomen (`abdomen`, `fur`)
 *   resting backward behind the perch.
 * - Rounded fuzzy moth head (`head`) crowned with wide sweeping feathery
 *   golden pectinate antennae (`feather` + `brass` shafts), coiled golden
 *   proboscis (`brass`), and glowing nocturnal moon-emerald eyes (`emissive_rune`).
 * - Vast sweeping velvet-indigo & teal lobed Luna-moth wings (`wing_l`, `wing_r`,
 *   `silk` + `feather` champagne costa fringe) tapering into curled hindwing
 *   swallowtail streamers and crowned with four blazing pale-emerald crescent
 *   moon-eyespots (`emissive_rune`, 3 vox thick for front/back LOD1 clarity!).
 * - Pure JS (zero `three` imports), explicit canonical `materialKeys` passed
 *   directly to `new VoxelCraftGrid(...)`, 6-connected bones, `drawCalls <= 18`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crt_forest_giant_lunar_silk_moth';
export const BIOME_ID = 'whispering_forest';
const ASSET_NAME_ZH = '幽林巨月丝蛾';
const ASSET_NAME_EN = 'Giant Lunar Silk-Moth';
const ASSET_LORE_ZH =
  '栖息于幽林古木苔桩之上的巨型夜行月神丝蛾，绒白胸腹生有鎏金羽状触角，宽大天鹅绒靛青与幽翠长尾双翼绽放着盈盈发光的淡翡翠月眼斑。';

const VOXEL_SIZE_METERS = 0.025;

const EXPLICIT_MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'foliage',
  'fur',
  'scale',
  'silk',
  'feather',
  'brass',
  'emissive_rune',
  'eye_luminous',
]);
const ALLOWED_MATS = new Set(EXPLICIT_MATERIAL_KEYS);

const evenLo = (v) => Math.floor(v) & ~1;

function checkMat(matKey, fallback) {
  const k = matKey ?? fallback;
  if (!ALLOWED_MATS.has(k)) {
    throw new RangeError(`Disallowed material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

function makeWorldSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, loRaw, hiRaw, drawFn, defaultMat = 'fur') => {
    const safeDef = checkMat(defaultMat);
    const lo = [evenLo(loRaw[0]), evenLo(loRaw[1]), evenLo(loRaw[2])];
    const hi = [Math.ceil(hiRaw[0]), Math.ceil(hiRaw[1]), Math.ceil(hiRaw[2])];
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];

    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const src = new VoxelCraftGrid(dims[0], dims[1], dims[2], {
        voxelSizeMeters: VOXEL_SIZE_METERS,
        materialKeys: [...EXPLICIT_MATERIAL_KEYS],
      });
      const [ox, oy, oz] = lo;
      const inLat = (x, y, z) =>
        x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];
      const resolveCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);

      const point = (x, y, z, col, mat = safeDef) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (!inLat(ix, iy, iz)) return;
        const c = resolveCol(col, ix, iy, iz);
        if (c != null) src.set(ix - ox, iy - oy, iz - oz, c, checkMat(mat, safeDef));
      };

      const box = (x0, y0, z0, x1, y1, z1, col, mat = safeDef) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        const mk = checkMat(mat, safeDef);
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              const c = resolveCol(col, x, y, z);
              if (c != null) src.set(x - ox, y - oy, z - oz, c, mk);
            }
          }
        }
      };

      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = safeDef) => {
        const ix0 = Math.max(lo[0], Math.floor(cx - rx - 1));
        const ix1 = Math.min(hi[0], Math.ceil(cx + rx + 1));
        const iy0 = Math.max(lo[1], Math.floor(cy - ry - 1));
        const iy1 = Math.min(hi[1], Math.ceil(cy + ry + 1));
        const iz0 = Math.max(lo[2], Math.floor(cz - rz - 1));
        const iz1 = Math.min(hi[2], Math.ceil(cz + rz + 1));
        const mk = checkMat(mat, safeDef);
        const irx = 1 / Math.max(0.5, rx);
        const iry = 1 / Math.max(0.5, ry);
        const irz = 1 / Math.max(0.5, rz);
        for (let y = iy0; y <= iy1; y += 1) {
          const dy = (y - cy) * iry;
          const dy2 = dy * dy;
          if (dy2 > 1.02) continue;
          for (let z = iz0; z <= iz1; z += 1) {
            const dz = (z - cz) * irz;
            const dyz2 = dy2 + dz * dz;
            if (dyz2 > 1.02) continue;
            for (let x = ix0; x <= ix1; x += 1) {
              const dx = (x - cx) * irx;
              if (dx * dx + dyz2 <= 1.0) {
                const c = resolveCol(col, x, y, z);
                if (c != null) src.set(x - ox, y - oy, z - oz, c, mk);
              }
            }
          }
        }
      };

      const sweep = (nodes, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        for (let i = 0; i < nodes.length - 1; i += 1) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const steps = Math.max(2, Math.ceil(dist * 2.8));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const cx = a[0] + (b[0] - a[0]) * t;
            const cy = a[1] + (b[1] - a[1]) * t;
            const cz = a[2] + (b[2] - a[2]) * t;
            const rx = a[3] + (b[3] - a[3]) * t;
            const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
            const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
            ellipsoid(cx, cy, cz, rx, ry, rz, col, mk);
          }
        }
      };

      // Solid 3-vox-thick XY/curved silk moth wing sheet eliminates all pinholes
      const wingSheet = (quadA, quadB, quadC, quadD, scallopAmp, colFn, mat = 'silk') => {
        const mk = checkMat(mat, safeDef);
        const stepsU = 44;
        const stepsV = 36;
        for (let iu = 0; iu <= stepsU; iu += 1) {
          const u = iu / stepsU;
          const sc = scallopAmp * Math.sin(u * Math.PI * 2.0);
          for (let iv = 0; iv <= stepsV; iv += 1) {
            const v = iv / stepsV;
            const tx = quadA[0] + (quadB[0] - quadA[0]) * u;
            const ty = quadA[1] + (quadB[1] - quadA[1]) * u;
            const tz = quadA[2] + (quadB[2] - quadA[2]) * u;
            const bx = quadD[0] + (quadC[0] - quadD[0]) * u;
            const by = quadD[1] + (quadC[1] - quadD[1]) * u + sc;
            const bz = quadD[2] + (quadC[2] - quadD[2]) * u;
            const px = Math.round(tx + (bx - tx) * v);
            const py = Math.round(ty + (by - ty) * v);
            const pz = Math.round(tz + (bz - tz) * v);
            for (const dx of [0, px >= 0 ? -1 : 1]) {
              for (const dz of [-1, 0, 1]) {
                if (inLat(px + dx, py, pz + dz)) {
                  const colVal = colFn(px + dx, py, pz + dz, u, v);
                  if (colVal != null) src.set(px + dx - ox, py - oy, pz + dz - oz, colVal, mk);
                }
              }
            }
          }
        }
      };

      drawFn({ g: src, point, box, ellipsoid, sweep, wingSheet });
      src.pruneFloatingVoxels({ policy: 'largest_component' });

      g.materialKeys = [...src.materialKeys];
      g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));
      g.cells.set(src.cells);
    });
  };
}

// Whispering forest bark, moss, ivory silk fur, golden plumes, velvet-indigo/teal wings & moon-emerald glow
const barkDark = paint('timber', 0x30241c, { plankW: 4, plankLen: 14, variance: 0.08 });
const barkMid = paint('timber', 0x4f3b2c, { plankW: 4, plankLen: 14, variance: 0.09 });
const barkCut = paint('plaster', 0x876747, { variance: 0.07 });
const mossDeep = paint('plaster', 0x204d34, { variance: 0.08 });
const mossBright = paint('plaster', 0x448556, { variance: 0.09 });
const mossTip = paint('plaster', 0x76b879, { variance: 0.06 });
const furIvory = paint('fur', 0xe6e0cf, { variance: 0.06 });
const furSilver = paint('fur', 0xc7ccd6, { variance: 0.07 });
const furIndigo = paint('fur', 0x2d2c54, { variance: 0.07 });
const legBronze = paint('scale', 0x5c432b, { variance: 0.07 });
const plumeGold = paint('feather', 0xdeaa3e, { variance: 0.07 });
const plumeLight = paint('feather', 0xf2d16b, { variance: 0.06 });
const brassStem = paint('metal', 0xbf8a28, { variance: 0.05 });
const wingIndigo = paint('silk', 0x202247, { variance: 0.07 });
const wingSapphire = paint('silk', 0x2b3e6e, { variance: 0.07 });
const wingTeal = paint('silk', 0x2d7d7d, { variance: 0.08 });
const wingSeafoam = paint('silk', 0x77c9a6, { variance: 0.07 });
const wingHaloDark = paint('silk', 0x15142b, { variance: 0.04 });
const wingGoldTrim = paint('feather', 0xdba946, { variance: 0.06 });

function barkShade(x, y, z) {
  const furrow = Math.sin(Math.atan2(z, x) * 6 + y * 0.25);
  return furrow < -0.35 ? barkDark(x, y, z) : barkMid(x, y, z);
}

function mossShade(x, y, z) {
  const wave = Math.sin(x * 0.55 + z * 0.45) + Math.cos(y * 0.6);
  if (wave > 0.6) return mossTip(x, y, z);
  if (wave < -0.35) return mossDeep(x, y, z);
  return mossBright(x, y, z);
}

function forewingColor(x, y, z, u, v) {
  // Dramatic velvet-indigo outer rim -> sapphire -> luminous forest teal -> seafoam core
  const distSpot = Math.hypot((u - 0.58) * 1.15, (v - 0.42) * 0.95);
  if (distSpot >= 0.14 && distSpot <= 0.2) return wingHaloDark(x, y, z);
  if (v > 0.86 || u > 0.92) return wingSeafoam(x, y, z);
  if (u > 0.66 || v > 0.64) return wingIndigo(x, y, z);
  if (u > 0.36) return wingSapphire(x, y, z);
  return v < 0.28 ? wingSeafoam(x, y, z) : wingTeal(x, y, z);
}

function hindwingColor(x, y, z, u, v) {
  const distSpot = Math.hypot((u - 0.48) * 1.0, (v - 0.5) * 1.0);
  if (distSpot >= 0.2 && distSpot <= 0.26) return wingHaloDark(x, y, z);
  if (v > 0.82) return wingSeafoam(x, y, z);
  if (u < 0.35) return wingTeal(x, y, z);
  return wingSapphire(x, y, z);
}

function moonEyeGlow(x, y) {
  const wave = Math.sin(y * 0.7 + Math.abs(x) * 0.35);
  return wave > 0.25 ? 0xd9ffe8 : 0x73f2ba;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'insectoid_lepidopteran',
  archetype: 'winged_drake',
  intelligenceTier: 'Instinct',
  dignityTier: 'Sentinel',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([0.45, 0.95, 0.72]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, -0.025, 0.05]),
      max: Object.freeze([-0.075, 0.075, 0.15]),
    }),
    center: Object.freeze([-0.1125, 0.025, 0.1]),
    facing: Object.freeze([-0.4, 0.0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#73f2ba',
    eyelidHex: '#2d2c54',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, -0.025, 0.05]),
      max: Object.freeze([0.15, 0.075, 0.15]),
    }),
    center: Object.freeze([0.1125, 0.025, 0.1]),
    facing: Object.freeze([0.4, 0.0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#73f2ba',
    eyelidHex: '#2d2c54',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#202247',
      eyelidHex: '#c7ccd6',
    },
    mouth: {
      bone: 'head',
      lipHex: '#bf8a28',
      backingHex: '#202247',
    },
    overlays: {
      eyeGlow01: 0.92,
      eyeGlowHex: '#73f2ba',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'lunar_moth_perched',
  bendSign: 1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['perch', 'moon_bask']),
  idle: 'perch',
  strideHz: 0.85,
  sway: 0.05,
  lateral: 0.028,
  counter: 0.06,
  breathHz: 0.36,
  breath: 0.016,
  curiosity: 0.22,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.42,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'whispering_forest_lunar_silk_moth',
    look: Object.freeze({
      familyId: 'giant_lunar_silk_moth',
      rank: 'elite',
      form: 'nocturnal_emerald_luna_moth',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Giant nocturnal lunar silk-moth perched atop a grounded mossy ancient-bark stump, with feathery golden pectinate antennae, plush ivory-silver thorax, and velvet-indigo & teal lobed wings bearing four glowing pale-emerald moon-eyespots.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.2375, y: 0, z: -0.525 }),
  max: Object.freeze({ x: 1.2375, y: 1.6, z: 0.525 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'lunar_moth_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_wing_l_moon', bone: 'wing_l', offset: Object.freeze({ x: -0.72, y: 0.32, z: -0.15 }) }),
  Object.freeze({ id: 'socket_wing_r_moon', bone: 'wing_r', offset: Object.freeze({ x: 0.72, y: 0.32, z: -0.15 }) }),
  Object.freeze({ id: 'socket_antennae', bone: 'head', offset: Object.freeze({ x: 0, y: 0.3, z: 0.14 }) }),
]);

// Draw calls: pedestal(4: timber,foliage,endgrain,emissive_rune) + torso(2: fur,scale)
//   + abdomen(1: fur) + head(4: fur,brass,feather,emissive_rune)
//   + wing_l(3: silk,feather,emissive_rune) + wing_r(3: silk,feather,emissive_rune) = 17 <= 18
export function buildGiantLunarSilkMothVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'winged_drake', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      pedestal: { rx: [0, 0], ry: [-0.04, 0.04], rz: [0, 0], bend: 0.05 },
      torso: { rx: [-0.18, 0.18], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.28 },
      abdomen: { rx: [-0.26, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 },
      head: { rx: [-0.28, 0.3], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.48 },
      wing_l: { rx: [-0.36, 0.36], ry: [-0.42, 0.38], rz: [-0.62, 0.28], bend: 0.7 },
      wing_r: { rx: [-0.36, 0.36], ry: [-0.38, 0.42], rz: [-0.28, 0.62], bend: 0.7 },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'pedestal') {
        n.position.x = n.pivotLocal.x;
        n.position.y = n.pivotLocal.y;
        n.position.z = n.pivotLocal.z;
        n.rotation.x = 0;
        n.rotation.z = 0;
        n.rotation.y = 0;
      } else if (k === 'wing_l' || k === 'wing_r') {
        const s = k === 'wing_l' ? -1 : 1;
        if (clip === 'fly_flap' || clip === 'takeoff' || clip === 'special') {
          n.rotation.y = s * (-0.32 * Math.sin(t * 4.4));
          n.rotation.z = s * (0.28 * Math.sin(t * 4.4));
        } else if (clip === 'attack' || clip === 'roar') {
          n.rotation.y = s * (-0.38 + 0.1 * Math.sin(t * 7.0));
        } else {
          n.rotation.y = s * (-0.12 - 0.08 * Math.sin(t * 1.4));
        }
      } else if (k === 'head') {
        n.rotation.y = 0.14 * Math.sin(t * 1.3);
        n.rotation.x = 0.06 * Math.cos(t * 1.9);
      } else if (k === 'abdomen') {
        n.rotation.x = 0.06 * Math.sin(t * 1.8);
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PEDESTAL - Grounded mossy ancient-bark stump (`y = 0..24`, 4 drawCalls: timber, foliage, endgrain, emissive_rune)
  part('pedestal', 'root', [0, 10, 0], [-18, 0, -18], [18, 28, 18], ({ sweep, ellipsoid, box }) => {
    // Broad gnarled ancient oak root buttresses planted rock-solid at y = 0..2!
    box(-10, 0, -10, 10, 3, 10, barkDark, 'timber');
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2 + 0.45;
      sweep(
        [
          [Math.cos(a) * 5, 10, Math.sin(a) * 5, 4.4, 4.2, 4.4],
          [Math.cos(a) * 10.5, 4.0, Math.sin(a) * 10.5, 3.8, 3.4, 3.8],
          [Math.cos(a) * 14.0, 1.5, Math.sin(a) * 14.0, 3.2, 2.2, 3.2],
        ],
        barkShade,
        'timber'
      );
    }
    // Twisting tapered ancient bark trunk rising to flat perch shelf at y = 24
    sweep(
      [
        [0, 2, 0, 8.6, 3.4, 8.2],
        [0.5, 10, -0.5, 6.8, 4.2, 6.6],
        [0, 19, 0.5, 7.8, 4.2, 7.4],
        [0, 24.5, 1.5, 9.2, 3.2, 8.2],
      ],
      barkShade,
      'timber'
    );
    // Warm cut heartwood perch ring crowning the stump (`endgrain`)
    ellipsoid(0, 25.5, 1.5, 6.8, 1.6, 5.8, barkCut, 'endgrain');
    // Lush whispering-forest moss crown & hanging moss cushions (`foliage`)
    for (const [mx, my, mz, rx, ry, rz] of [
      [-6.5, 24.5, 3.5, 4.8, 2.5, 4.4],
      [6.5, 24.0, 1.5, 4.8, 2.6, 4.4],
      [0, 23.8, -5.0, 5.2, 2.6, 3.8],
      [-5.5, 15.0, 5.8, 3.8, 2.4, 3.4],
      [5.5, 11.5, 5.5, 3.6, 2.2, 3.2],
      [6.2, 10.5, -4.5, 3.8, 2.6, 3.2],
      [-7.8, 5.5, 6.5, 3.4, 2.2, 3.2],
      [8.0, 4.5, 6.2, 3.2, 2.0, 3.0],
    ]) {
      ellipsoid(mx, my, mz, rx, ry, rz, mossShade, 'foliage');
    }
    // Glowing pale-emerald forest spore beads tucked into mossy bark ledges (`emissive_rune`)
    box(-7, 25, 4, -5, 26, 6, moonEyeGlow, 'emissive_rune');
    box(6, 24, -1, 8, 25, 1, moonEyeGlow, 'emissive_rune');
    box(-5, 15, 7, -3, 16, 8, moonEyeGlow, 'emissive_rune');
  }, 'timber');

  // 2. TORSO - Plush ivory-silver furred moth thorax gripping bark perch (2 drawCalls: fur + scale)
  part('torso', 'pedestal', [0, 34, 1], [-14, 23, -10], [14, 46, 12], ({ ellipsoid, sweep }) => {
    // Plump velvety cream-ivory furred thorax body
    ellipsoid(0, 35.5, 0.5, 8.6, 8.4, 8.2, (x, y, z) => (y >= 39 || z >= 5 ? furIvory(x, y, z) : furSilver(x, y, z)), 'fur');
    // Fluffy sculpted moth shoulder ruff collar
    ellipsoid(0, 41.5, 2.5, 9.6, 4.2, 6.2, furIvory, 'fur');
    // Six tucked bronze-chitin hooked moth legs clasping straight down into mossy bark perch!
    for (const s of [-1, 1]) {
      for (const lz of [-2.5, 1.5, 5.0]) {
        sweep(
          [
            [s * 5.2, 30.0, lz, 1.8, 1.8, 1.8],
            [s * 6.8, 26.8, lz + 1.0, 1.5, 1.5, 1.5],
            [s * 5.2, 24.5, lz + 0.5, 1.4, 1.4, 1.4],
          ],
          legBronze,
          'scale'
        );
      }
    }
  }, 'fur');

  // 3. ABDOMEN - Segmented velvet-indigo & silver-striped moth tail body (1 drawCall: fur)
  part('abdomen', 'torso', [0, 31, -6], [-10, 18, -26], [10, 38, -2], ({ sweep, ellipsoid }) => {
    sweep(
      [
        [0, 32.0, -5, 6.6, 6.0, 5.4],
        [0, 29.0, -12, 6.8, 5.8, 5.6],
        [0, 25.0, -18, 5.4, 4.8, 4.8],
        [0, 21.8, -23, 3.0, 2.8, 3.2],
      ],
      (x, y, z) => (Math.floor((z + 28) / 3.5) % 2 === 0 ? furIndigo(x, y, z) : furSilver(x, y, z)),
      'fur'
    );
    // Fluffy ivory-cream tail tuft tip
    ellipsoid(0, 21.2, -23.5, 2.6, 2.4, 2.6, furIvory, 'fur');
  }, 'fur');

  // 4. HEAD - Fuzzy ivory moth head, golden feathery pectinate antennae & glowing eyes (4 drawCalls)
  part('head', 'torso', [0, 42, 6], [-24, 36, 0], [24, 64, 18], ({ ellipsoid, sweep, box }) => {
    // Soft plush furred moth head
    ellipsoid(0, 44.0, 7.2, 5.6, 4.8, 4.8, furIvory, 'fur');
    // Subtle dark collar crest behind eyes
    ellipsoid(0, 45.2, 5.0, 5.8, 3.8, 3.2, furIndigo, 'fur');

    // Glowing nocturnal moon-emerald compound eyes (symmetric 3x2x2+ for LOD1!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -6 : 4;
      const ex1 = s < 0 ? -4 : 6;
      box(ex0, 43, 9, ex1, 45, 11, moonEyeGlow, 'eye_luminous');
    }

    // Coiled golden-bronze silk-moth proboscis beneath snout (`brass`)
    sweep(
      [
        [0, 40.5, 10.5, 1.3, 1.3, 1.3],
        [0, 38.2, 12.2, 1.2, 1.2, 1.2],
        [0, 37.8, 10.4, 1.1, 1.1, 1.1],
      ],
      brassStem,
      'brass'
    );

    // Wide iconic FEATHERY GOLDEN PECTINATE ANTENNAE (`brass` curved stems + `feather` comb plumes!)
    for (const s of [-1, 1]) {
      const stemNodes = [
        [s * 2.5, 47.2, 8.2, 1.4, 1.4, 1.4],
        [s * 7.8, 52.8, 9.2, 1.25, 1.25, 1.25],
        [s * 14.5, 57.5, 8.5, 1.2, 1.2, 1.2],
        [s * 19.5, 60.5, 6.2, 1.1, 1.1, 1.1],
      ];
      sweep(stemNodes, brassStem, 'brass');
      // Sculpted feathery golden comb barbs flaring outward & upward along each antenna shaft!
      for (const [bx, by, bz, len] of [
        [s * 6.5, 51.8, 9.2, 4.2],
        [s * 10.5, 55.2, 9.0, 5.2],
        [s * 14.2, 57.8, 8.5, 4.8],
        [s * 17.8, 59.8, 7.0, 3.6],
      ]) {
        sweep([[bx, by, bz, 1.25], [bx + s * len * 0.55, by + len * 0.85, bz + 0.5, 1.1]], plumeGold, 'feather');
        sweep([[bx, by, bz, 1.25], [bx + s * len * 0.78, by - len * 0.45, bz - 0.5, 1.05]], plumeLight, 'feather');
      }
    }
  }, 'fur');

  // 5. WING L & WING R - Sweeping velvet-indigo & teal lobed Luna-moth wings (`x = ±50`, `2.50m` span!)
  for (const [wname, s] of [
    ['wing_l', -1],
    ['wing_r', 1],
  ]) {
    const x0 = Math.min(s * 5, s * 50);
    const x1 = Math.max(s * 5, s * 50);
    part(wname, 'torso', [s * 7, 36, -2], [x0, 12, -20], [x1, 64, 4], ({ wingSheet, sweep, ellipsoid, box }) => {
      // Broad sweeping velvet-indigo & teal FOREWING arcing up and wide to x = ±48, y = 62!
      wingSheet(
        [s * 6, 40, -1],
        [s * 48, 60, -8],
        [s * 39, 34, -10],
        [s * 7, 29, -4],
        3.5,
        forewingColor,
        'silk'
      );
      // Graceful lobed HINDWING flaring softly down to y = 21
      wingSheet(
        [s * 7, 34, -4],
        [s * 30, 36, -9],
        [s * 24, 21, -12],
        [s * 8, 22, -7],
        2.6,
        hindwingColor,
        'silk'
      );
      // Curled Luna-moth SWALLOWTAIL STREAMERS descending elegantly to y = 13!
      sweep(
        [
          [s * 17, 23, -10, 3.0, 2.2, 2.0],
          [s * 19, 17, -13, 2.2, 2.0, 1.8],
          [s * 23, 13.5, -14.5, 1.8, 1.8, 1.6],
          [s * 26.5, 15.5, -14.0, 1.4, 1.5, 1.4],
        ],
        (x, y, z) => (y <= 17 ? wingSeafoam(x, y, z) : wingTeal(x, y, z)),
        'silk'
      );
      // Golden-champagne leading costa feather-edge crest framing upper forewing sweep
      sweep(
        [
          [s * 6.5, 41.0, 0.5, 2.2, 2.0, 2.2],
          [s * 22.0, 50.0, -3.5, 2.0, 1.8, 2.0],
          [s * 37.5, 57.5, -6.5, 1.8, 1.7, 1.8],
          [s * 48.0, 60.0, -8.0, 1.6, 1.6, 1.6],
        ],
        wingGoldTrim,
        'feather'
      );
      // Four blazing pale-emerald MOON-EYESPOTS (`emissive_rune`, 4+ vox thick in Z so visible front & back!)
      // Forewing large crescent moon-eyespot
      ellipsoid(s * 30.0, 46.5, -6.0, 3.8, 3.8, 2.6, moonEyeGlow, 'emissive_rune');
      // Hindwing glowing jade-emerald moon-orb (3+ vox thick centered on hindwing plane, clean halo!)
      ellipsoid(s * 18.5, 28.5, -8.5, 3.1, 3.1, 3.0, moonEyeGlow, 'emissive_rune');
      // Solid shoulder anchor collar tying wings solidly to thorax side
      box(s < 0 ? -9 : 5, 32, -5, s < 0 ? -5 : 9, 41, 0, wingIndigo, 'silk');
    }, 'silk');
  }

  const handle = r.complete();
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'winged_drake',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 5,
      maxHp: 82,
      ac: 14,
      speed: 8.5,
      abilities: { STR: 10, DEX: 17, CON: 13, INT: 5, WIS: 16, CHA: 14 },
      actions: ['lunar_spore_flutter', 'emerald_gale', 'slumber_pollen'],
      xpReward: 620,
    },
    buildRigFn() {
      return buildGiantLunarSilkMothVisual();
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      return rigHandle?.animate?.(elapsed, animState) ?? null;
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  subBiomeId: BIOME_ID,
  subBiomes: Object.freeze([BIOME_ID]),
  tier: 2,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'insectoid', 'moth', 'lunar', 'forest', 'winged', BIOME_ID]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 6,
    maxVertices: 8000,
    declaredVertices: 7800,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: EXPLICIT_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 28,
    elevationDeg: 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  creatureMeta: Object.freeze({
    rigCategory: 'winged_drake',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.6,
      width: 2.475,
      bodyLength: 1.05,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Instinct',
    tier: 2,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildGiantLunarSilkMothVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
