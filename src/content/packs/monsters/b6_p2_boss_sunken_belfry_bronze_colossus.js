import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "construct_golem",
  archetype: "heavy_biped",
  intelligenceTier: "Medium",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4a4642",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#ffb84d",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.12,
        0,
        0.264
      ],
      "max": [
        -0.024,
        0.048,
        0.288
      ]
    },
    "center": [
      -0.072,
      0.024,
      0.276
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffb84d",
    "eyelidHex": 4997164,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb84d",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0,
        0.264
      ],
      "max": [
        0.144,
        0.048,
        0.288
      ]
    },
    "center": [
      0.096,
      0.024,
      0.276
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffb84d",
    "eyelidHex": 4997164,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb84d",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c2_mon_boss_sunken_belfry_bronze_colossus';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
export const VOXEL_SIZE = 0.024;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_stomp',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: 0.1, nightGlow: 0.85, moodTint: 'arcane_ember' });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  handAction: 'hammer',
  shield: true,
  idle: 'guard',
  windup: 0.7,
  strike: 0.24,
  recovery: 0.72,
  strideHz: 0.86,
  sway: 0.038,
  stanceRoll: 0.022,
  bob: 0.016,
  headBob: 0.026,
  jawOpen: 0.48,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Instinct',
  attackStyle: 'club_overhead',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hammer_head',
      bone: 'weapon_R',
      at: Object.freeze([0, 26 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'shield_boss',
      bone: 'shield_L',
      at: Object.freeze([-7 * VOXEL_SIZE, 1 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'bell_mouth',
      bone: 'head',
      at: Object.freeze([0, -5 * VOXEL_SIZE, 9 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  bronzeDeep: 0x4b3924,
  bronzeMid: 0x735733,
  bronzeBright: 0x9c7846,
  goldBand: 0xc99c4d,
  goldBright: 0xe6c16c,
  verdigrisDeep: 0x2b5952,
  verdigrisMid: 0x418277,
  verdigrisLight: 0x5da699,
  ironDark: 0x292a2e,
  ironMid: 0x44464d,
  coreDeep: 0xd67118,
  coreGlow: 0xffb733,
  coreHot: 0xffe585,
  visorRim: 0x1e1916,
  oralGum: 0x613e28,
  oralPalate: 0x241c18,
  oralTongue: 0xd49635,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function bronzeShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  const patinaWave = Math.sin(x * 0.28 + y * 0.19) * Math.cos(z * 0.31 - y * 0.14);
  if (patinaWave > 0.56) return n > 0.6 ? PAL.verdigrisLight : PAL.verdigrisMid;
  if (patinaWave > 0.44 && n > 0.5) return PAL.verdigrisDeep;
  if (ny > 0.55) return n > 0.5 ? PAL.bronzeBright : PAL.bronzeMid;
  return n > 0.72 ? PAL.bronzeBright : n < 0.25 ? PAL.bronzeDeep : PAL.bronzeMid;
}

function fillBox({ point }, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (c != null) point(x, y, z, c);
      }
    }
  }
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function buildProfiles() {
  // Continuous colossal bronze torso spine from pelvis (-12) through broad belfry chest (+6) to short neck (+13)
  const spine = axialProfile([
    [-12, 33, 9.6, 6.8],
    [-7, 36, 12.8, 8.6],
    [-2, 43, 14.8, 11.4],
    [2, 52, 16.4, 13.0],
    [5, 59, 15.8, 12.2],
    [8, 65, 10.0, 7.6],
    [11, 69, 8.0, 6.4],
    [13, 72, 7.4, 6.0],
  ]);

  // Cast-bronze bell-helm head core continuing forward along +Z (z = 2..20)
  const head = axialProfile([
    [2, 70.0, 6.8, 5.8],
    [6, 73.5, 9.2, 8.0],
    [10, 74.5, 9.8, 8.4],
    [14, 73.8, 8.8, 7.6],
    [18, 72.6, 6.6, 6.0],
    [20, 72.0, 4.6, 4.4],
  ]);

  return { spine, head };
}

function buildBronzeColossusRig(id = ASSET_ID, ctx = {}) {
  const { spine, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Resonant bell-visor oral cavity carved into the bronze helm
  const mouth = oralSculpt(head, {
    hinge: [0, 69, 9],
    lip: (z) => 69.2 + 0.05 * (z - 9),
    tip: 19,
    skin: (x, y, z, ny) => bronzeShade(x, y, z, ny),
    gum: PAL.oralGum,
    palate: PAL.oralPalate,
    tongue: PAL.oralTongue,
  });

  const plugPelvisTorso = loftSocketPlug(spine, -3, -1, 0.36, 3);
  const plugTorsoNeck = loftSocketPlug(spine, 8, -1, 0.38, 3);
  const plugNeckHead = loftSocketPlug(head, 9, -1, 0.38, 3);

  const kernel = rig(id, VOXEL_SIZE, 'biped', ctx, {
    oral: { ...mouth.meta, back: 13, tip: 19 },
    limits: {
      torso: { rx: [-0.2, 0.2], ry: [-0.26, 0.26], rz: [-0.16, 0.16] },
      arm_L_upper: { rx: [-1.1, 0.8], ry: [-0.45, 0.45], rz: [-0.35, 0.55] },
    },
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });


  const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x4b3924, 'brass'], [0x735733, 'brass'], [0x9c7846, 'brass'], [0xc99c4d, 'brass'], [0xe6c16c, 'brass'], [0x2b5952, 'brass'], [0x418277, 'brass'], [0x5da699, 'brass'], [0x292a2e, 'iron'], [0x44464d, 'iron'], [0xd67118, 'emissive_rune'], [0xffb733, 'emissive_rune'], [0xffe585, 'emissive_rune'], [0x1e1916, 'iron'], [0x613e28, 'brass'], [0x241c18, 'iron'], [0xd49635, 'brass']];
function _i6w12PickMat(rgb, fallback) {
  const r = (rgb >>> 16) & 255, gr = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback;
  let bestD = 1e9;
  for (let k = 0; k < _I6W12_SEM_PAL.length; k += 1) {
    const [hx, mk] = _I6W12_SEM_PAL[k];
    const dr = r - ((hx >>> 16) & 255);
    const dg = gr - ((hx >>> 8) & 255);
    const db = b - (hx & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = mk;
    }
  }
  return best;
}
      const primary = /joint/.test(bn) ? 'iron' : 'brass';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = sculptFn(g, ...rest);
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

  const part = sculptor(kernel);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    kernel.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (!c) g.clear(ix, iy, iz);
          else g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. PELVIS (heavy cast-bronze armored hip ring + bell-skirt tassets)
  part('pelvis', 'root', [0, 34, -3], [-17, 23, -15], [17, 44, 7], (draw) => {
    draw.loft(spine, -12, -2, (x, y, z, ny) => {
      if (y === 34 || y === 38) return PAL.goldBand;
      return bronzeShade(x, y, z, ny);
    });

    // Armored front & rear bronze bell-skirt tassets
    fillBox(draw, -7, 24, -1, 7, 34, 3, (x, y) => {
      if (y === 24 && Math.abs(x) % 2 === 1) return null;
      if (Math.abs(x) >= 6 || y === 25) return PAL.goldBand;
      if (Math.abs(x) <= 1 && y >= 28 && y <= 31) return PAL.coreGlow;
      return bronzeShade(x, y, 2);
    });
    fillBox(draw, -8, 25, -13, 8, 34, -10, (x, y) => (y === 25 ? PAL.verdigrisMid : bronzeShade(x, y, -12)));
    // Solid upper waist pedestal so torso socket stays fully seated at LOD0/LOD1
    fillEllipsoid(draw, 0, 41, -3, 10.5, 5.5, 8.5, PAL.ironDark);
  });

  // 2. TORSO (monumental patinated bronze cuirass + bell-relief chest & amber resonant core + twin back belfry chimes)
  part('torso', 'pelvis', [0, 44, -1], [-19, 32, -16], [19, 73, 16], (draw) => {
    plugPelvisTorso.draw(draw.loft, PAL.ironDark);
    // Deep vertical waist socket inside pelvis + shoulder socket anchor for arm_L_upper
    fillEllipsoid(draw, 0, 39, -3, 10.2, 7.8, 8.5, PAL.ironDark);
    fillEllipsoid(draw, -13, 62, 1, 6.5, 5.5, 5.5, PAL.ironDark);
    draw.loft(spine, -3, 8, (x, y, z, ny) => {
      // Horizontal embossed cathedral bell-bands across cuirass
      if (y === 44 || y === 60) return PAL.goldBand;
      return bronzeShade(x, y, z, ny);
    });

    // Recessed chest bell-relief frame & glowing dark-gold resonant chime core (暗金鸣核)
    fillEllipsoid(draw, 0, 52, 11, 7.6, 8.2, 3.6, (x, y, z, dx, dy) => {
      const r2 = dx * dx + dy * dy;
      if (r2 > 0.72) return PAL.goldBand;
      if (r2 > 0.48) return PAL.verdigrisDeep;
      if (r2 < 0.22) return PAL.coreHot;
      return (x + y) % 2 === 0 ? PAL.coreGlow : PAL.coreDeep;
    });

    // Twin sunken belfry bronze chime bells mounted on upper back
    for (const side of [-1, 1]) {
      for (let y = 55; y <= 71; y++) {
        const ty = (y - 55) / 16;
        const r = 4.6 * (1 - ty * 0.42);
        for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d2 = (dx * dx + dz * dz) / (r * r);
            if (d2 > 1 || (y < 60 && d2 < 0.45)) continue;
            const col =
              y === 56 || y === 69
                ? PAL.goldBand
                : d2 > 0.78
                  ? bronzeShade(side * 8 + dx, y, -10 + dz)
                  : PAL.verdigrisDeep;
            draw.point(side * 8 + dx, y, -10 + dz, col);
          }
        }
      }
    }
  });

  // 3. NECK (short armored bronze & wrought-iron collar)
  part('neck', 'torso', [0, 65, 4], [-11, 59, -2], [11, 75, 14], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.ironDark);
    draw.loft(spine, 6, 13, (x, y, z) => (y % 3 === 0 ? PAL.ironMid : PAL.ironDark));
    // Raised gilded gorget rim
    fillEllipsoid(draw, 0, 66, 5, 10.4, 2.4, 8.6, (x, y, z, dx, dy, dz) => {
      if (dx * dx + dz * dz < 0.5) return null;
      return y >= 67 ? PAL.goldBand : PAL.verdigrisMid;
    });
  });

  // 4. HEAD (oralSculpt resonant bell-visor cavity + monumental cast-bronze belfry bell-helm)
  partEye('head', 'neck', [0, 74, 8], [-14, 65, -4], [14, 96, 22], (draw, setMat) => {
    plugNeckHead.draw(draw.loft, PAL.ironDark);
    draw.loft(head, 5, 20, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.oralPalate || c === PAL.oralGum) {
        return bronzeShade(x, y, z, v);
      }
      return c;
    });
    mouth.dentition(draw, true);
    // Interior-only vaulted resonant palate roof (z = 15..16) & sealed throat bulkhead (z = 9..10)
    for (let z = 15; z <= 16; z++) {
      for (let y = 65; y < 73; y++) setMat(0, y, z, 0);
      draw.point(0, 73, z, PAL.oralPalate);
      draw.point(0, 74, z, bronzeShade(0, 74, z, 0.2));
      for (const s of [-1, 1]) {
        for (let y = 65; y < 71; y++) setMat(s, y, z, 0);
        for (let y = 71; y <= 73; y++) draw.point(s, y, z, PAL.ironDark);
        for (let y = 65; y < 70; y++) setMat(s * 2, y, z, 0);
        for (let y = 70; y <= 73; y++) draw.point(s * 2, y, z, PAL.ironDark);
      }
    }
    for (let z = 17; z <= 18; z++) {
      draw.point(0, 73, z, bronzeShade(0, 73, z, 0.1));
    }
    for (let z = 9; z <= 10; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 67; y <= 71; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 66, z, PAL.ironDark);
      }
      for (const s of [-1, 1]) {
        for (let y = 67; y <= 71; y++) draw.point(s * 3, y, z, PAL.ironDark);
      }
    }

    // Glowing amber-gold twin visor eyes (recessed behind overhanging visor rim eyelid)
    for (let x = -6; x <= 6; x++) {
      for (let y = 73; y <= 76; y++) {
        for (let z = 18; z <= 21; z++) {
          setMat(x, y, z, 0);
        }
      }
    }
    for (let x = -6; x <= 6; x++) {
      for (let y = 73; y <= 76; y++) {
        for (let z = 16; z <= 21; z++) {
          const isEye = y >= 74 && y <= 75 && z >= 18 && z <= 19 && Math.abs(x) >= 2 && Math.abs(x) <= 5;
          if (isEye) {
            setMat(x, y, z, Math.abs(x) === 3 || Math.abs(x) === 4 ? PAL.coreHot : PAL.coreGlow, 'eye_luminous');
          } else if (z >= 18 && z <= 21 && (y === 76 || y === 73 || Math.abs(x) === 6 || Math.abs(x) <= 1)) {
            setMat(x, y, z, PAL.visorRim, 'eyelid_skin');
          }
        }
      }
    }

    // Monumental Cathedral Bell-Helm Dome (y = 76..94) with flared rim & top suspension ring
    const bellCx = 0;
    const bellCz = 8;
    for (let y = 76; y <= 93; y++) {
      const ty = (y - 76) / 17;
      const r = ty < 0.25 ? 12.2 - ty * 6.0 : 10.7 * Math.cos(((ty - 0.25) / 0.75) * Math.PI * 0.45);
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d2 = (dx * dx + dz * dz) / Math.max(1, r * r);
          if (d2 > 1.0) continue;
          const col =
            y === 77 || y === 86
              ? PAL.goldBand
              : Math.abs(dx) <= 1 && dz > 0
                ? PAL.goldBright
                : bronzeShade(bellCx + dx, y, bellCz + dz, ty);
          draw.point(bellCx + dx, y, bellCz + dz, col);
        }
      }
    }
    // Bell-crown suspension lug on apex
    fillBox(draw, -3, 93, 7, 3, 95, 9, (x, y) => (Math.abs(x) <= 1 && y === 94 ? null : PAL.goldBand));
  });

  // 5. JAW (independent articulated bronze visor-jaw carved by oralSculpt)
  part('jaw', 'head', [0, 69, 9], [-9, 63, 7], [9, 72, 21], (draw) => {
    draw.loft(head, 8, 19, (x, y, z, v, u, depth) => {
      if (z >= 15 && z <= 16 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax === 2 ? 69 : 67;
        if (y > troughY) return null;
        if (ax === 0 && y === 67) return PAL.oralTongue;
        return bronzeShade(x, y, z, v);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.oralTongue || c === PAL.oralGum) return bronzeShade(x, y, z, v);
      return c;
    });
    for (let z = 15; z <= 16; z++) {
      draw.point(0, 66, z, PAL.ironDark);
      draw.point(0, 67, z, PAL.oralTongue);
      for (const s of [-1, 1]) {
        draw.point(s, 66, z, PAL.ironDark);
        draw.point(s, 67, z, PAL.ironDark);
        for (let y = 66; y <= 69; y++) draw.point(s * 2, y, z, PAL.bronzeMid);
      }
    }
    draw.point(0, 67, 17, PAL.bronzeMid);
    mouth.dentition(draw, false);
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-2.132, 69, 9, 1.75], [2.132, 69, 9, 1.75]], PAL.ironDark);
  });

  // 6. RIGHT GIANT BELL-HAMMER ARM CHAIN: arm_R_upper -> arm_R_lower -> weapon_R
  part('arm_R_upper', 'torso', [17, 62, 1], [10, 40, -9], [28, 72, 11], (draw) => {
    draw.rod(
      [
        [17, 62, 1, 4.6],
        [19, 53, 1, 4.2],
        [20, 44, 2, 3.8],
      ],
      PAL.ironMid,
    );
    // Massive layered bell-rim shoulder pauldron
    fillEllipsoid(draw, 19, 63, 1, 7.8, 6.2, 8.2, (x, y, z, dx, dy) => {
      if (dy < -0.35) return null;
      if (y === 60 || y === 68) return PAL.goldBand;
      return bronzeShade(x, y, z, dy);
    });
  });

  part('arm_R_lower', 'arm_R_upper', [20, 44, 2], [14, 27, -4], [27, 48, 16], (draw) => {
    draw.rod(
      [
        [20, 44, 2, 3.8],
        [21, 38, 6, 3.6],
        [21, 32, 10, 3.5],
      ],
      PAL.bronzeMid,
    );
    // Heavy cast-bronze gauntlet cuff & fist
    fillEllipsoid(draw, 21, 35, 8, 4.2, 4.0, 4.2, (x, y, z) =>
      y === 37 ? PAL.goldBand : bronzeShade(x, y, z),
    );
    fillEllipsoid(draw, 21, 31, 11, 3.6, 3.4, 3.6, PAL.ironMid);
  });

  // Independent Giant Cast-Bronze Belfry Bell-Hammer (`weapon_R`)
  part('weapon_R', 'arm_R_lower', [21, 32, 10], [11, 10, -4], [31, 72, 40], (draw) => {
    // Heavy iron-bound hammer haft running diagonally forward-upward
    draw.rod(
      [
        [21, 14, -1, 2.0],
        [21, 32, 10, 2.2],
        [21, 56, 26, 2.2],
      ],
      PAL.ironDark,
    );
    // Gold pommel cap & grip collars
    fillEllipsoid(draw, 21, 13, -1, 2.8, 2.8, 2.8, PAL.goldBand);
    fillBox(draw, 18, 29, 8, 24, 35, 12, PAL.goldBand);

    // Massive cast-bronze belfry war-bell hammerhead centered around [21, 58, 28]
    for (let dx = -8; dx <= 8; dx++) {
      const flare = 1 + 0.16 * (Math.abs(dx) / 8);
      const r = 6.2 * flare;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
          const d2 = (dy * dy + dz * dz) / (r * r);
          if (d2 > 1.0) continue;
          const x = 21 + dx;
          const y = 58 + dy;
          const z = 28 + dz;
          let col;
          if (Math.abs(dx) >= 7) {
            col = d2 < 0.28 ? PAL.coreHot : d2 > 0.72 ? PAL.goldBand : PAL.bronzeBright;
          } else if (Math.abs(dx) === 4 || Math.abs(dx) === 0) {
            col = PAL.goldBand;
          } else if (d2 < 0.18) {
            col = PAL.coreGlow;
          } else {
            col = bronzeShade(x, y, z, dy / r);
          }
          draw.point(x, y, z, col);
        }
      }
    }
    // Top bell-hammer finial spike
    draw.rod(
      [
        [21, 64, 28, 2.2],
        [21, 70, 31, 1.0],
      ],
      PAL.goldBright,
    );
  });

  // 7. LEFT HEAVY BELL-RIM ROUND SHIELD ARM CHAIN: arm_L_upper -> arm_L_lower -> shield_L
  part('arm_L_upper', 'torso', [-17, 62, 1], [-28, 40, -9], [-4, 72, 11], (draw) => {
    // Deep shoulder ball-socket inside torso so attack_claw_l never splits
    fillEllipsoid(draw, -12, 62, 1, 7.2, 5.6, 5.8, PAL.ironMid);
    draw.rod(
      [
        [-17, 62, 1, 4.6],
        [-19, 53, 1, 4.2],
        [-20, 44, 2, 3.8],
      ],
      PAL.ironMid,
    );
    fillEllipsoid(draw, -19, 63, 1, 7.8, 6.2, 8.2, (x, y, z, dx, dy) => {
      if (dy < -0.35) return null;
      if (y === 60 || y === 68) return PAL.goldBand;
      return bronzeShade(x, y, z, dy);
    });
  });

  part('arm_L_lower', 'arm_L_upper', [-20, 44, 2], [-27, 28, -4], [-14, 48, 15], (draw) => {
    draw.rod(
      [
        [-20, 44, 2, 3.8],
        [-21, 38, 6, 3.6],
        [-21, 33, 9, 3.5],
      ],
      PAL.bronzeMid,
    );
    fillEllipsoid(draw, -21, 36, 7, 4.0, 3.8, 4.0, (x, y, z) =>
      y === 38 ? PAL.goldBand : bronzeShade(x, y, z),
    );
  });

  // Independent Heavy Cast-Bronze Bell-Rim Round Shield (`shield_L`)
  part('shield_L', 'arm_L_lower', [-22, 34, 10], [-33, 17, -7], [-20, 53, 27], (draw) => {
    // Inner wrought-iron shield handle & arm brace
    fillBox(draw, -25, 31, 6, -21, 37, 13, PAL.ironDark);

    // Thick circular cast-bronze bell-rim round shield (radius 15.5 in Y-Z plane)
    const cy = 35;
    const cz = 10;
    const R = 15.5;
    for (let y = 19; y <= 51; y++) {
      const dy = (y - cy) / R;
      for (let z = -6; z <= 26; z++) {
        const dz = (z - cz) / R;
        const r2 = dy * dy + dz * dz;
        if (r2 > 1.0) continue;

        const domeX = Math.round(Math.cos(Math.min(1, Math.sqrt(r2)) * Math.PI * 0.45) * 3.0);
        const outerX = -27 - domeX;
        const ang = Math.atan2(dy, dz);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.14;

        for (let t = 0; t <= 3; t++) {
          const x = outerX + t;
          let col;
          if (t === 3) {
            col = PAL.ironDark;
          } else if (r2 > 0.84) {
            col = t === 0 ? PAL.goldBright : PAL.goldBand;
          } else if (r2 > 0.68 && r2 <= 0.74) {
            col = PAL.verdigrisLight;
          } else if (r2 < 0.08) {
            col = t === 0 ? PAL.coreHot : PAL.coreGlow;
          } else if (r2 < 0.16) {
            col = PAL.goldBand;
          } else if (spoke && t === 0) {
            col = PAL.goldBand;
          } else {
            col = bronzeShade(x, y, z, dy);
          }
          draw.point(x, y, z, col);
        }
        // Protruding central bronze clapper-boss
        if (r2 < 0.07) {
          draw.point(outerX - 1, y, z, PAL.coreHot);
        }
      }
    }
  });

  // 8. HEAVY ARMORED LEGS & GROUNDED SABATON FEET (leg_L/R_upper -> leg_L/R_lower -> foot_L/R)
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const hipX = side * 9;

    part(`leg_${tag}_upper`, 'pelvis', [hipX, 33, -2], [hipX - 7, 17, -9], [hipX + 7, 37, 7], (draw) => {
      draw.rod(
        [
          [hipX, 34, -2, 5.2],
          [hipX, 26, 0, 4.6],
          [hipX, 19, 2, 4.2],
        ],
        PAL.bronzeMid,
      );
      fillEllipsoid(draw, hipX + side * 1, 27, 0, 5.0, 5.6, 5.0, (x, y, z, dx) =>
        dx * side < -0.2 ? null : bronzeShade(x, y, z),
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [hipX, 19, 2], [hipX - 7, 4, -6], [hipX + 7, 23, 9], (draw) => {
      draw.rod(
        [
          [hipX, 19, 2, 4.2],
          [hipX, 12, 1, 4.0],
          [hipX, 6, 0, 3.8],
        ],
        PAL.bronzeDeep,
      );
      // Bell-shaped cast-bronze knee guard & verdigris shin greave
      fillEllipsoid(draw, hipX, 19, 5, 4.4, 3.2, 3.0, (x, y) => (y === 17 ? PAL.goldBand : PAL.bronzeBright));
      fillBox(draw, hipX - 4, 7, 2, hipX + 4, 16, 5, (x, y, z) =>
        y === 7 || y === 16 ? PAL.goldBand : bronzeShade(x, y, z),
      );
    });

    // Broad flat-soled cast-bronze sabaton grounded at exact y === 0
    part(`foot_${tag}`, `leg_${tag}_lower`, [hipX, 6, 0], [hipX - 7, 0, -6], [hipX + 7, 9, 12], (draw) => {
      fillBox(draw, hipX - 5, 0, -4, hipX + 5, 4, 8, (x, y, z) => {
        if (y === 0) return PAL.ironDark;
        if (y === 1) return PAL.verdigrisDeep;
        if (z === 8 && y === 3) return PAL.goldBand;
        return bronzeShade(x, y, z);
      });
      // Armored armored toe-cap
      fillBox(draw, hipX - 4, 0, 8, hipX + 4, 3, 10, (x, y) => (y === 0 ? PAL.ironDark : PAL.bronzeBright));
      // Ankle cuff
      fillEllipsoid(draw, hipX, 6, 0, 4.2, 2.6, 4.2, PAL.goldBand);
    });
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildBronzeColossusRig(ASSET_ID, ctx);
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const BOSS_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '沉没钟楼青铜巨像首领',
  nameEn: 'Sunken Belfry Bronze Colossus Boss',
  rigCategory: 'biped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildBronzeColossusRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.144, -0.024, 0.192]),
      max: Object.freeze([0.024, 0.072, 0.336]),
    }),
    center: Object.freeze([-0.072, 0.024, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: 0xffc852,
    eyelidHex: 0x4c402c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, -0.024, 0.192]),
      max: Object.freeze([0.168, 0.072, 0.336]),
    }),
    center: Object.freeze([0.096, 0.024, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: 0xffc852,
    eyelidHex: 0x4c402c,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '沉没钟楼青铜巨像首领',
  nameEn: 'Sunken Belfry Bronze Colossus Boss',
  lore: '镇守沉没钟楼深层的铜绿青铜巨像首领，胸腔嵌有古钟浮纹与暗金鸣核，右手独立挥舞巨型青铜钟锤、左手举持厚钟缘圆盾，轰鸣震荡水下回廊。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['monster', 'boss', 'colossus', 'bronze', 'belfry', 'biped', 'hammer', 'shield']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 144,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['brass', 'iron', 'ashlar', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'sunken_belfry_bronze_colossus',
  }),
  eyeProfile: EYE_PROFILE,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: BOSS_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
