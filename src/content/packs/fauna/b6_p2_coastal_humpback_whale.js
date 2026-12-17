import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';

export const ASSET_ID = 'c2_fauna_coastal_humpback_whale';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.06;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_charge',
  'attack_bite',
  'attack_tail_sweep',
  'attack_breach_slam',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.88,
  strideHz: 0.62,
  sway: 0.085,
  bob: 0.032,
  jawOpen: 0.68,
  availableActions: AVAILABLE_ACTIONS,
});

const WHALE_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.28, 0.3], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.34 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.72], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.3 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.3, 0.3], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.34 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.42 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.46, 0.46], ry: [-0.36, 0.36], rz: [-0.2, 0.2], bend: 0.48 }),
  fluke: jointLimits('tail_fluke', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.22, 0.22], bend: 0.54 }),
  flipper_L_inner: jointLimits('fin_L', false, { rx: [-0.45, 0.45], ry: [-0.4, 0.4], rz: [-0.65, 0.65] }),
  flipper_L_tip: jointLimits('fin_L_tip', false, { rx: [-0.35, 0.35], ry: [-0.3, 0.3], rz: [-0.5, 0.5] }),
  flipper_R_inner: jointLimits('fin_R', false, { rx: [-0.45, 0.45], ry: [-0.4, 0.4], rz: [-0.65, 0.65] }),
  flipper_R_tip: jointLimits('fin_R_tip', false, { rx: [-0.35, 0.35], ry: [-0.3, 0.3], rz: [-0.5, 0.5] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['body']),
      at: Object.freeze([0, -0.84, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'rostrum',
      bone: 'head',
      at: Object.freeze([0, 0, 2.0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'dorsal_crown',
      bone: 'body',
      at: Object.freeze([0, 0.78, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  slateDeep: 0x1e2c3a,
  slateMid: 0x2b3f52,
  slateLight: 0x3e586e,
  dorsalSheen: 0x52718a,
  bellyCream: 0xe6e1d3,
  bellyPale: 0xd0cbbd,
  pleatGroove: 0x7b8894,
  barnacleLight: 0xf2ede0,
  barnacleGray: 0xb8b2a2,
  tubercleDark: 0x243444,
  blowholeDark: 0x121b24,
  eyeGlow: 0x8adcf2,
  eyeRim: 0x141d26,
  baleenGum: 0x5c3c44,
  baleenPalate: 0x3b262e,
  baleenTongue: 0x9c6570,
  flukeMottle: 0xd9d6cc,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function whaleShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Ventral throat pleats & pleated cream belly (grooved longitudinal furrows)
  if (ny < -0.22 && z > -14) {
    const pleat = Math.abs(x) % 2 === 0;
    if (z > 4 && pleat && ny < -0.35) return PAL.pleatGroove;
    if (n > 0.86) return PAL.barnacleLight;
    if (n > 0.78) return PAL.barnacleGray;
    return n > 0.45 ? PAL.bellyCream : PAL.bellyPale;
  }
  // Mottled light ventral underside along tail peduncle
  if (ny < -0.45) {
    return n > 0.6 ? PAL.bellyPale : PAL.slateLight;
  }
  // Barnacle clusters scattered near throat margin & chin
  if (z > 24 && Math.abs(ny) < 0.25 && n > 0.9) {
    return PAL.barnacleLight;
  }
  // Deep rock-slate blue-gray dorsal skin with subtle highlight sheen
  if (ny > 0.65) {
    return n > 0.7 ? PAL.dorsalSheen : n < 0.25 ? PAL.slateDeep : PAL.slateMid;
  }
  return n > 0.72 ? PAL.slateLight : n < 0.25 ? PAL.slateDeep : PAL.slateMid;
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

function buildWhaleProfile() {
  // Unified streamlined coastal humpback whale body from peduncle tip (-72) to rostrum tip (+67)
  return axialProfile([
    [-72, 24.0, 1.8, 1.6],
    [-64, 24.0, 3.0, 2.8],
    [-56, 24.0, 4.2, 4.2],
    [-44, 23.5, 5.8, 6.2],
    [-32, 23.0, 7.8, 8.2],
    [-20, 22.5, 10.2, 10.2],
    [-8, 22.0, 12.6, 12.0],
    [4, 21.6, 14.4, 13.2],
    [16, 21.8, 15.6, 13.8],
    [28, 22.0, 14.8, 12.8],
    [38, 22.4, 13.0, 11.2],
    [48, 22.6, 10.6, 9.2],
    [56, 22.8, 7.8, 6.8],
    [63, 23.1, 4.6, 4.2],
    [67, 23.3, 2.2, 2.2],
  ]);
}

function buildFlipperSegment(draw, side, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, chordStart, chordEnd, isTip) {
  const steps = Math.abs(xEnd - xStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(xStart + (xEnd - xStart) * t);
    const cy = yStart + (yEnd - yStart) * t;
    const zLead = zLeadStart + (zLeadEnd - zLeadStart) * t;
    const chord = chordStart + (chordEnd - chordStart) * t;
    // Characteristic scalloped leading-edge tubercles on humpback pectoral flippers
    const knob = Math.sin(i * 0.95) > 0.45 ? 1.5 : 0;
    const z0 = Math.floor(zLead - chord);
    const z1 = Math.ceil(zLead + knob);

    for (let z = z0; z <= z1; z++) {
      const cz = (zLead + knob - z) / Math.max(1, chord + knob);
      const thick = Math.max(1, Math.round(Math.sin(Math.min(1, Math.max(0, cz)) * Math.PI) * (isTip ? 2.2 : 3.4)));
      for (let dy = -thick; dy <= thick; dy++) {
        const y = Math.round(cy + dy);
        const isLeading = z >= zLead - 1;
        let col;
        if (isLeading && knob > 0 && hash3(x, y, z) > 0.45) {
          col = PAL.barnacleLight;
        } else if (dy < 0) {
          col = hash3(x, y, z) > 0.72 ? PAL.bellyPale : PAL.bellyCream;
        } else if (dy === thick) {
          col = hash3(x, y, z) > 0.85 ? PAL.barnacleGray : PAL.slateDeep;
        } else {
          col = PAL.slateMid;
        }
        draw.point(x, y, z, col);
      }
    }
  }
}

function buildHumpbackWhaleRig(id = ASSET_ID, ctx = {}) {
  const profile = buildWhaleProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Filter-feeding baleen whale oral cavity (baleen: true)
  const mouth = oralSculpt(profile, {
    hinge: [0, 19, 34],
    lip: (z) => 20.4 + 0.08 * (z - 34),
    tip: 65,
    baleen: true,
    skin: (x, y, z, ny, nx) => whaleShade(x, y, z, ny, nx),
    gum: PAL.baleenGum,
    palate: PAL.baleenPalate,
    tongue: PAL.baleenTongue,
  });

  // Seamless inter-segment socket plugs along the continuous flexible spine
  const plugHead = loftSocketPlug(profile, 32, -1, 0.34, 3);
  const plugSpine1 = loftSocketPlug(profile, 10, 1, 0.34, 3);
  const plugSpine2 = loftSocketPlug(profile, -8, 1, 0.36, 3);
  const plugTail1 = loftSocketPlug(profile, -24, 1, 0.38, 3);
  const plugTail2 = loftSocketPlug(profile, -44, 1, 0.4, 3);
  const plugFluke = loftSocketPlug(profile, -62, 1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: WHALE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const part = sculptor(kernel);

  // 1. BODY (main anterior thorax with pleated ventral throat sac)
  part('body', 'root', [0, 22, 20], [-18, 6, 6], [18, 38, 35], (draw) => {
    draw.loft(profile, 10, 32, whaleShade);
  });

  // 2. HEAD (rostrum with baleen oralSculpt upper cavity, blowholes, snout tubercles & eyes)
  part('head', 'body', [0, 22, 32], [-16, 9, 22], [16, 36, 69], (draw) => {
    plugHead.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, 32, 67, mouth.upper);
    mouth.dentition(draw, true);

    // Paired dorsal blowholes recessed slightly on crown
    for (const side of [-1, 1]) {
      fillBox(draw, side * 2, 33, 36, side * 2, 34, 39, PAL.blowholeDark);
    }

    // Characteristic humpback rostrum tubercles (sensory knobs along upper snout)
    for (let z = 40; z <= 62; z += 5) {
      const [cy, rx, ry] = profile(z);
      const topY = Math.round(cy + ry);
      for (const side of [-1, 1]) {
        const kx = Math.round(side * rx * 0.58);
        fillEllipsoid(draw, kx, topY, z, 1.3, 1.1, 1.3, (x, y, z2) =>
          hash3(x, y, z2) > 0.55 ? PAL.barnacleGray : PAL.tubercleDark,
        );
      }
      fillEllipsoid(draw, 0, topY, z + 2, 1.2, 1.0, 1.2, PAL.tubercleDark);
    }

    // Expressive glowing lateral whale eyes set above jaw hinge
    for (const side of [-1, 1]) {
      fillBox(draw, side * 12 - 1, 21, 39, side * 12 + 1, 23, 42, (x, y, z) => {
        if (y === 22 && z >= 40 && z <= 41) return PAL.eyeGlow;
        return PAL.eyeRim;
      });
    }
  });

  // 3. JAW (independent articulated filter-feeding lower jaw with baleen pleats & chin barnacles)
  part('jaw', 'head', [0, 19, 34], [-14, 7, 32], [14, 24, 67], (draw) => {
    draw.loft(profile, 33, 65, mouth.lower);
    mouth.dentition(draw, false);
    mouth.condyle(draw);
    // Chin barnacle cluster at lower mandible tip
    fillEllipsoid(draw, 0, 21, 64, 2.2, 1.6, 2.0, (x, y, z) =>
      hash3(x, y, z) > 0.4 ? PAL.barnacleLight : PAL.barnacleGray,
    );
  });

  // 4. LONG KNOBBY PECTORAL FLIPPERS: flipper_{L,R}_inner -> flipper_{L,R}_tip
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * 14;
    const mx = side * 32;
    const ex = side * 49;

    part(
      `flipper_${tag}_inner`,
      'body',
      [sx, 16, 24],
      [Math.min(sx, mx) - 2, 7, 4],
      [Math.max(sx, mx) + 2, 23, 30],
      (draw) => {
        buildFlipperSegment(draw, side, sx, mx, 16, 13, 26, 20, 12, 11, false);
      },
    );

    part(
      `flipper_${tag}_tip`,
      `flipper_${tag}_inner`,
      [mx, 13, 18],
      [Math.min(mx, ex) - 2, 4, -2],
      [Math.max(mx, ex) + 2, 20, 24],
      (draw) => {
        buildFlipperSegment(draw, side, mx, ex, 13, 11, 20, 10, 11, 4, true);
      },
    );
  }

  // 5. SPINE_1 (mid trunk, z = -8..10)
  part('spine_1', 'body', [0, 22, 10], [-16, 7, -10], [16, 38, 20], (draw) => {
    plugSpine1.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -8, 10, whaleShade);
  });

  // 6. SPINE_2 (posterior trunk with iconic humpback dorsal fin & fleshy hump ridge, z = -24..-8)
  part('spine_2', 'spine_1', [0, 22, -8], [-14, 8, -26], [14, 44, 2], (draw) => {
    plugSpine2.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -24, -8, whaleShade);

    // Characteristic fleshy hump & swept-back falcate dorsal fin (z = -20..-9)
    for (let z = -20; z <= -9; z++) {
      const t = (z + 20) / 11; // 0 = rear, 1 = front
      const finH = Math.round(Math.sin(t * Math.PI) * 8.5 + (1 - t) * 2.5);
      const [cy, , ry] = profile(z);
      const baseTop = Math.floor(cy + ry) - 1;
      for (let dy = 0; dy <= finH; dy++) {
        const halfW = dy < 3 ? 2 : dy < 6 ? 1 : 0;
        for (let dx = -halfW; dx <= halfW; dx++) {
          draw.point(dx, baseTop + dy, z, dy > finH - 2 ? PAL.dorsalSheen : PAL.slateDeep);
        }
      }
    }
  });

  // 7. TAIL_1 (muscular caudal peduncle front, z = -44..-24)
  part('tail_1', 'spine_2', [0, 23, -24], [-11, 11, -46], [11, 35, -15], (draw) => {
    plugTail1.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -44, -24, whaleShade);
    // Dorsal peduncle knuckle ridge
    for (let z = -42; z <= -26; z += 4) {
      const [cy, , ry] = profile(z);
      fillEllipsoid(draw, 0, Math.round(cy + ry), z, 1.3, 1.4, 1.6, PAL.slateDeep);
    }
  });

  // 8. TAIL_2 (narrow caudal peduncle stock, z = -62..-44)
  part('tail_2', 'tail_1', [0, 24, -44], [-8, 14, -64], [8, 33, -36], (draw) => {
    plugTail2.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -62, -44, whaleShade);
  });

  // 9. FLUKE (broad horizontal notched humpback tail fluke with mottled underside, z = -78..-60)
  part('fluke', 'tail_2', [0, 24, -62], [-27, 19, -80], [27, 29, -54], (draw) => {
    plugFluke.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -72, -62, whaleShade);

    // Broad crescent-shaped horizontal tail fluke wings (x = -26..+26)
    for (let x = -26; x <= 26; x++) {
      const ax = Math.abs(x) / 26;
      // Central median fluke notch at x near 0
      const notch = ax < 0.08 ? (0.08 - ax) * 32 : 0;
      const zLead = -62 - Math.pow(ax, 1.35) * 10;
      const chord = (1 - Math.pow(ax, 1.5)) * 12 + 2 - notch;
      const z0 = Math.floor(zLead - Math.max(1, chord));
      const z1 = Math.ceil(zLead);

      for (let z = z0; z <= z1; z++) {
        const cz = (zLead - z) / Math.max(1, chord);
        // Subtle scalloped trailing edge
        if (cz > 0.84 && Math.abs(x) % 3 === 1) continue;
        const thick = cz < 0.35 && ax < 0.55 ? 2 : 1;
        for (let dy = -thick; dy <= thick; dy++) {
          const y = 24 + dy;
          let col;
          if (dy < 0) {
            col = hash3(x, y, z) > 0.38 ? PAL.flukeMottle : PAL.slateLight;
          } else if (cz > 0.82) {
            col = PAL.dorsalSheen;
          } else {
            col = PAL.slateDeep;
          }
          draw.point(x, y, z, col);
        }
      }
    }
  });

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

export function buildVisual(ctx = {}) {
  const handle = buildHumpbackWhaleRig(ASSET_ID, ctx);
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

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const WHALE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '近海座头鲸',
  nameEn: 'Coastal Humpback Whale',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildHumpbackWhaleRig(ASSET_ID, {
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

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '近海座头鲸',
  nameEn: 'Coastal Humpback Whale',
  lore: '巡游于近海深水湾的庞大座头鲸，深岩蓝灰背脊配结节长胸鳍与斑驳藤壶腹喉褶皱，能张开鲸须滤食并跃水拍浪。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'aquatic', 'whale', 'humpback', 'serpentine_aquatic', 'baleen']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 144,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'wet_skin', 'barnacle_shell']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'coastal_humpback_whale',
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: WHALE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
