/**
 * @file src/content/packs/fauna/mistfen_bog_and_marsh_monsters/crt_mistfen_twoheaded_bog_hydra.js
 * Mistfen Two-Headed Bog Hydra (`crt_mistfen_twoheaded_bog_hydra`).
 * Biome: `mistfen_willow_mire` (vs = 0.03m).
 *
 * Armored mossy-emerald swamp hydra (`quadruped`, 8 meshed bones, 14 drawCalls):
 * - Broad armored mossy-emerald barrel torso (`scale`) with pale seafoam-ochre
 *   ribbed belly plates, jagged dorsal osteoderms, mossy shoulder crust (`foliage`),
 *   and pulsing pale-teal venom vein markings (`emissive_rune`).
 * - Twin articulated snapping serpent necks & heads (`head_L`, `head_R`) branching
 *   cleanly from the shoulders with wide flared turquoise neck frills, hooked brow
 *   horns, gaping fanged jaws, pale-teal throat venom channels (`emissive_rune`),
 *   and phase-locked symmetric `eye_cornea` reptile eyes.
 * - Sweeping armored swamp tail (`tail`) and four splayed webbed marsh feet
 *   grounded 3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildMistfenCreatureEntry,
  buildMistfenCreatureRig,
  hash3,
} from './mistfenRigKit.js';

export const ASSET_ID = 'crt_mistfen_twoheaded_bog_hydra';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'foliage', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'draconid_hydra',
  archetype: 'multihead_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'MarshApexMonstrosity',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.24, 0.98, 0.86]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head_L',
    bounds: Object.freeze({
      min: Object.freeze([-0.48, 0.99, 0.51]),
      max: Object.freeze([-0.06, 1.11, 0.69]),
    }),
    center: Object.freeze([-0.27, 1.05, 0.60]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#33f5d4',
    eyelidHex: '#15382e',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head_R',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.78, 0.63]),
      max: Object.freeze([0.48, 0.90, 0.81]),
    }),
    center: Object.freeze([0.27, 0.84, 0.72]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#33f5d4',
    eyelidHex: '#15382e',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'reptile',
  bendSign: 1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.95,
  sway: 0.04,
  lateral: 0.025,
  counter: 0.06,
  tailLag: 0.68,
  crestLag: 0.24,
  breathHz: 0.34,
  breath: 0.012,
  curiosity: 0.22,
  windup: 0.44,
  strike: 0.16,
  recovery: 0.5,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bog_hydra_emerald_teal',
    look: Object.freeze({ form: 'emerald_teal', biome: BIOME_ID }),
    summaryZh: '苍苔碧渊双头水蛇：深翠沼鳞、松石颈褶、荧光浅青毒纹与双首獠牙',
  }),
  Object.freeze({
    id: 'bog_hydra_jade_silt',
    look: Object.freeze({ form: 'jade_silt', biome: BIOME_ID }),
    summaryZh: '淤泥墨玉双头水蛇：墨橄榄甲鳞、孔雀青扇褶与幽蓝磷光毒腺',
  }),
]);

const P_EMERALD = Object.freeze({
  scaleDark: paint('scale', 0x163326, { variance: 0.06 }),
  scaleMid: paint('scale', 0x265c40, { variance: 0.06 }),
  scaleBright: paint('scale', 0x418257, { variance: 0.06 }),
  bellyMain: paint('plaster', 0x9ab082, { variance: 0.05 }),
  bellyShade: paint('plaster', 0x6f8760, { variance: 0.05 }),
  frillDeep: paint('plaster', 0x105b66, { variance: 0.06 }),
  frillMid: paint('plaster', 0x1fa3a6, { variance: 0.06 }),
  frillEdge: paint('plaster', 0x5ee0d8, { variance: 0.05 }),
  scuteDark: paint('scale', 0x13261d, { variance: 0.05 }),
  webbing: paint('plaster', 0x2a6658, { variance: 0.05 }),
  fangIvory: 0xe6e0c8,
  hornDark: 0x1c2b24,
  mawDark: 0x3b1f29,
  tongueTeal: 0x47e8cf,
  mossDeep: paint('plaster', 0x1a3b1f, { variance: 0.07 }),
  mossMid: paint('plaster', 0x2d5e2c, { variance: 0.07 }),
  mossLit: paint('plaster', 0x5b8f42, { variance: 0.06 }),
  venomDeep: 0x147d7a,
  venomMid: 0x2be3d1,
  venomCore: 0xb0fff5,
  eyeIris: 0xffe042,
  eyePupil: 0x0c1c18,
  eyeGlint: 0xe8fffb,
});

const P_JADE = Object.freeze({
  ...P_EMERALD,
  scaleDark: paint('scale', 0x1b2920, { variance: 0.06 }),
  scaleMid: paint('scale', 0x324d34, { variance: 0.06 }),
  scaleBright: paint('scale', 0x507348, { variance: 0.06 }),
  frillDeep: paint('plaster', 0x164a6e, { variance: 0.06 }),
  frillMid: paint('plaster', 0x2b88ad, { variance: 0.06 }),
  frillEdge: paint('plaster', 0x73d4ed, { variance: 0.05 }),
  venomMid: 0x47cfff,
  venomCore: 0xcff7ff,
});

const HYDRA_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.34 }),
  head_L: jointLimits('head', false, { rx: [-0.52, 0.56], ry: [-0.68, 0.68], rz: [-0.34, 0.34], bend: 0.92 }),
  head_R: jointLimits('head', false, { rx: [-0.52, 0.56], ry: [-0.68, 0.68], rz: [-0.34, 0.34], bend: 0.92 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.34], ry: [-0.58, 0.58], rz: [-0.22, 0.22], bend: 0.72 }),
  leg_FL: jointLimits('limb', false, { rx: [-0.68, 0.68], ry: [-0.25, 0.25], rz: [-0.25, 0.25], bend: 0.78 }),
  leg_FR: jointLimits('limb', false, { rx: [-0.68, 0.68], ry: [-0.25, 0.25], rz: [-0.25, 0.25], bend: 0.78 }),
  leg_BL: jointLimits('limb', false, { rx: [-0.68, 0.68], ry: [-0.25, 0.25], rz: [-0.25, 0.25], bend: 0.78 }),
  leg_BR: jointLimits('limb', false, { rx: [-0.68, 0.68], ry: [-0.25, 0.25], rz: [-0.25, 0.25], bend: 0.78 }),
});

function buildHydraTorsoProfile() {
  return anatomicalProfile([
    { z: -21, cy: 20.5, rx: 6.4, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -13, cy: 21.5, rx: 10.6, ryTop: 7.8, ryBot: 7.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 22.0, rx: 12.2, ryTop: 9.0, ryBot: 8.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 10, cy: 23.0, rx: 13.0, ryTop: 9.8, ryBot: 8.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 18, cy: 24.0, rx: 11.4, ryTop: 8.4, ryBot: 7.6, station: ANATOMY_STATIONS.chest_keel },
    { z: 22, cy: 24.5, rx: 7.8, ryTop: 5.8, ryBot: 5.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawSerpentHead({
  sideSign,
  cx,
  cy,
  cz,
  neckNodes,
  jawOpen,
  pal,
  helpers,
}) {
  const { rod, ellipsoid, box, point, bridge } = helpers;

  // Muscular armored S-curved serpent neck sweeping from torso shoulder to skull
  rod(
    neckNodes,
    (x, y, z, t) => {
      const localMidX = neckNodes[0][0] + (cx - neckNodes[0][0]) * Math.min(1, t * 1.1);
      const isBelly = z > neckNodes[0][2] + t * (cz - neckNodes[0][2]) + 1.1 || (y < 42 && Math.abs(x - localMidX) < 2.1 && z > 18);
      if (isBelly && t < 0.9) return Math.floor(y / 2) % 2 === 0 ? pal.bellyMain(x, y, z) : pal.bellyShade(x, y, z);
      const ridge = Math.sin(y * 0.65 + t * 5.0) > 0.3;
      return ridge ? pal.scaleBright(x, y, z) : pal.scaleMid(x, y, z);
    },
    'scale',
  );

  // Armored dark dorsal spine ridge & pulsing pale-teal venom glands along outer neck spine
  for (let i = 1; i < neckNodes.length - 1; i += 1) {
    const n = neckNodes[i];
    ellipsoid(n[0], n[1] + 0.6, n[2] - 3.6, 1.5, 2.0, 2.2, pal.scuteDark, 'scale');
    if (i % 2 === 1) {
      ellipsoid(n[0] + sideSign * 2.8, n[1], n[2] + 0.5, 1.5, 1.5, 1.4, (x, y) => (
        Math.abs(y - n[1]) <= 0.6 ? pal.venomCore : pal.venomMid
      ), 'emissive_rune');
    }
  }

  // Glowing pale-teal throat venom channel running straight up the neck front (2 vox thick!)
  for (let i = 0; i < neckNodes.length - 1; i += 1) {
    const a = neckNodes[i];
    const b = neckNodes[i + 1];
    bridge(
      Math.round(a[0]),
      Math.round(a[1] + 0.5),
      Math.round(a[2] + a[3] * 0.72),
      Math.round(b[0]),
      Math.round(b[1] + 0.5),
      Math.round(b[2] + b[3] * 0.72),
      'emissive_rune',
      (_x, y) => (Math.floor(y / 3) % 2 === 0 ? pal.venomMid : pal.venomCore),
      1,
    );
  }

  // Flared turquoise neck frills fanning boldly left & right behind the skull (2.5-3 vox thick!)
  const frillCy = cy - 4;
  const frillCz = cz - 8.5;
  for (const fs of [-1, 1]) {
    // Upper sweeping frill wing
    rod(
      [
        [cx + fs * 2.5, frillCy + 2.5, frillCz + 1.5, 2.0],
        [cx + fs * 6.5, frillCy + 5.0, frillCz - 0.5, 2.0],
        [cx + fs * 10.5, frillCy + 7.2, frillCz - 2.0, 1.6],
      ],
      (x, y, z, t) => (t > 0.68 ? pal.frillEdge(x, y, z) : t > 0.3 ? pal.frillMid(x, y, z) : pal.frillDeep(x, y, z)),
      'scale',
    );
    // Mid wide frill lobe
    rod(
      [
        [cx + fs * 2.8, frillCy + 0.0, frillCz + 1.0, 2.2],
        [cx + fs * 7.8, frillCy + 0.5, frillCz - 1.0, 2.2],
        [cx + fs * 11.8, frillCy + 0.5, frillCz - 2.5, 1.7],
      ],
      (x, y, z, t) => (t > 0.62 ? pal.frillEdge(x, y, z) : pal.frillMid(x, y, z)),
      'scale',
    );
    // Lower tapered frill rib
    rod(
      [
        [cx + fs * 2.4, frillCy - 3.0, frillCz + 1.0, 2.0],
        [cx + fs * 6.8, frillCy - 4.2, frillCz - 0.8, 1.85],
        [cx + fs * 9.5, frillCy - 5.2, frillCz - 2.0, 1.5],
      ],
      (x, y, z, t) => (t > 0.6 ? pal.frillEdge(x, y, z) : pal.frillDeep(x, y, z)),
      'scale',
    );
    // Fill solid scalloped webbing between ribs so silhouette is full and bold at LOD1
    ellipsoid(cx + fs * 6.4, frillCy + 0.6, frillCz - 0.8, 4.4, 5.2, 1.8, (x, y) => {
      const dist = Math.hypot((x - cx) / 10.5, (y - frillCy) / 6.8);
      if (dist > 0.72) return pal.frillEdge(x, y, frillCz);
      return dist > 0.35 ? pal.frillMid(x, y, frillCz) : pal.frillDeep(x, y, frillCz);
    }, 'scale');
    // Glowing pale-teal venom eye-spot on each wide frill flare!
    ellipsoid(cx + fs * 7.2, frillCy + 1.2, frillCz + 0.8, 1.5, 1.7, 1.2, (x, y) => (
      Math.hypot(x - (cx + fs * 7.2), y - (frillCy + 1.2)) <= 0.85 ? pal.venomCore : pal.venomMid
    ), 'emissive_rune');
  }

  // Fierce broad serpent cranium (centered strictly on half-integer cx for exact LOD1 symmetry!)
  ellipsoid(cx, cy + 1.0, cz + 1.0, 5.4, 4.2, 5.6, (x, y, z) => (
    y >= cy + 3.2 ? pal.scaleDark(x, y, z) : (Math.abs(x - cx) >= 3.2 ? pal.scaleBright(x, y, z) : pal.scaleMid(x, y, z))
  ), 'scale');

  // Swept-back twin armored brow horns
  for (const hs of [-1, 1]) {
    rod(
      [
        [cx + hs * 3.0, cy + 3.6, cz + 0.5, 1.5],
        [cx + hs * 5.2, cy + 6.4, cz - 3.0, 1.35],
        [cx + hs * 6.0, cy + 8.6, cz - 6.0, 1.15],
      ],
      (_x, _y, _z, t) => (t > 0.65 ? pal.venomMid : pal.hornDark),
      'scale',
    );
    // Bold angled brow ridge above eye socket
    bridge(
      Math.round(cx + hs * 2.5),
      Math.round(cy + 3.5),
      Math.round(cz + 4.5),
      Math.round(cx + hs * 5.2),
      Math.round(cy + 3.8),
      Math.round(cz + 1.0),
      'scale',
      pal.scuteDark,
      1,
    );
  }

  // Upper draconic serpent snout extending aggressively forward with sharper tapered bridge
  ellipsoid(cx, cy + 1.1, cz + 6.8, 3.6, 2.5, 5.4, (x, y, z) => (
    z >= cz + 10.0 ? pal.scaleBright(x, y, z) : pal.scaleMid(x, y, z)
  ), 'scale');
  ellipsoid(cx, cy + 0.8, cz + 10.6, 2.7, 2.0, 3.2, (x, y, z) => (
    z >= cz + 12.2 ? pal.scaleDark(x, y, z) : pal.scaleBright(x, y, z)
  ), 'scale');
  // Twin nostril crest bumps
  for (const ns of [-1, 1]) {
    box(Math.round(cx + ns * 1.4) - 1, cy + 2, cz + 10, Math.round(cx + ns * 1.4), cy + 3, cz + 12, pal.scuteDark, 'scale');
  }

  // Upper ivory snapping fangs (anchored solidly into upper snout!)
  for (const fs of [-1, 1]) {
    box(Math.round(cx + fs * 2.4), cy - 3, cz + 9, Math.round(cx + fs * 2.4), cy, cz + 10, pal.fangIvory, 'scale');
    box(Math.round(cx + fs * 1.8), cy - 2, cz + 11, Math.round(cx + fs * 1.8), cy, cz + 12, pal.fangIvory, 'scale');
  }

  // Gaping lower snapping jaw + dark maw + forked pale-teal venomous tongue
  const jawDrop = jawOpen;
  ellipsoid(cx, cy - 2.6 - jawDrop, cz + 6.0, 3.2, 1.8, 5.4, (x, y, z) => (
    y <= cy - 3.2 - jawDrop ? pal.bellyMain(x, y, z) : pal.mawDark
  ), 'scale');
  // Solid jaw hinge throat bridge connecting lower jaw to upper skull
  ellipsoid(cx, cy - 1.2 - jawDrop * 0.4, cz + 2.0, 3.8, 2.4, 3.2, pal.scaleDark, 'scale');
  // Lower jaw fangs
  for (const fs of [-1, 1]) {
    box(Math.round(cx + fs * 2.0), Math.round(cy - 2 - jawDrop), cz + 9, Math.round(cx + fs * 2.0), Math.round(cy - jawDrop), cz + 10, pal.fangIvory, 'scale');
  }
  // Forked pale-teal glowing tongue rooted inside maw & protruding forward
  const tY = Math.round(cy - 1.5 - jawDrop * 0.6);
  bridge(Math.round(cx - 0.5), tY, cz + 3, Math.round(cx - 0.5), tY, cz + 12, 'emissive_rune', pal.tongueTeal, 0);
  point(Math.round(cx - 1.5), tY, cz + 12, pal.venomCore, 'emissive_rune');
  point(Math.round(cx - 1.5), tY, cz + 13, pal.venomCore, 'emissive_rune');
  point(Math.round(cx + 0.5), tY, cz + 12, pal.venomCore, 'emissive_rune');
  point(Math.round(cx + 0.5), tY, cz + 13, pal.venomCore, 'emissive_rune');

  // Even-aligned symmetric `eye_cornea` eyes (exact 1x1x2 LOD1 voxel cell per side!)
  const eyeY0 = Math.floor(cy + 1);
  const eyeZ0 = Math.floor(cz + 2);
  const leftX0 = Math.floor(cx - 5.5);
  const rightX0 = Math.floor(cx + 4.5);
  for (let y = eyeY0; y <= eyeY0 + 1; y += 1) {
    for (let z = eyeZ0; z <= eyeZ0 + 3; z += 1) {
      const isPupil = z === eyeZ0 + 2;
      const isGlint = y === eyeY0 + 1 && z === eyeZ0 + 3;
      const col = isGlint ? pal.eyeGlint : isPupil ? pal.eyePupil : pal.eyeIris;
      // Left lateral + front-angled cornea (2 vox thick in X for LOD1 survival!)
      point(leftX0, y, z, col, 'eye_luminous');
      point(leftX0 + 1, y, z, col, 'eye_luminous');
      // Right lateral + front-angled cornea (2 vox thick in X for LOD1 survival!)
      point(rightX0, y, z, col, 'eye_luminous');
      point(rightX0 + 1, y, z, col, 'eye_luminous');
    }
  }
}

function drawWebbedMarshFoot(helpers, cx, cz, pal, front = true) {
  const { box, rod, ellipsoid } = helpers;
  // Thick ankle cuff plunging into wide splayed webbed marsh pad (3 vox thick y = 0..2!)
  ellipsoid(cx, 3.2, cz, 4.2, 2.8, 4.4, pal.scaleDark, 'scale');
  // Broad solid webbing base (keeps all toes cleanly 6-connected at LOD0 & LOD1!)
  box(cx - 5, 0, cz - 2, cx + 5, 2, cz + (front ? 6 : 5), (x, y, z) => (
    z >= cz + 3 && Math.abs(x - cx) % 3 !== 0 ? pal.webbing(x, y, z) : pal.scaleDark(x, y, z)
  ), 'scale');
  // 3 stout splayed armored toes with pale-ivory marsh claws flush on floor y = 0..2
  for (const ox of [-4.2, 0, 4.2]) {
    rod(
      [
        [cx + ox * 0.55, 1.5, cz + 1.0, 1.5],
        [cx + ox, 1.0, cz + (front ? 7.0 : 6.0), 1.4],
      ],
      (_x, _y, _z, t) => (t > 0.7 ? pal.fangIvory : pal.scaleMid(0, 0, 0)),
      'scale',
    );
    box(Math.round(cx + ox) - 1, 0, cz + (front ? 5 : 4), Math.round(cx + ox) + 1, 1, cz + (front ? 8 : 7), (x, _y, z) => (
      z >= cz + (front ? 7 : 6) ? pal.fangIvory : pal.scaleDark(x, 0, z)
    ), 'scale');
  }
}

function attachHydraMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const attackT = Number.isFinite(params?.attackElapsed) ? params.attackElapsed : actionT;
    const breath = Math.sin(t * 2.0);
    const waveL = Math.sin(t * 1.9);
    const waveR = Math.sin(t * 1.9 + 1.8);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const isLeft = name.endsWith('_L') || name.endsWith('_FL') || name.endsWith('_BL');
      const isFront = name.includes('_F');

      if (name === 'root') continue;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') { r.x = 0.02 * breath; r.y = 0.025 * Math.sin(t * 0.9); }
        else if (name === 'head_L') { r.x = 0.06 * waveL; r.y = 0.14 * Math.sin(t * 1.1); r.z = -0.05 * waveL; }
        else if (name === 'head_R') { r.x = 0.08 * waveR; r.y = -0.16 * Math.sin(t * 1.25); r.z = 0.06 * waveR; }
        else if (name === 'tail') { r.y = 0.22 * Math.sin(t * 1.5); }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 5.2 : 3.0;
        const amp = clip === 'run' ? 0.42 : 0.26;
        const phase = (isLeft === isFront ? 0 : Math.PI);
        if (name === 'torso') {
          p.y += VS * (clip === 'run' ? 1.1 : 0.55) * Math.abs(Math.sin(t * pace));
          r.y = 0.06 * Math.sin(t * pace);
        } else if (name === 'head_L') { r.x = 0.12 * Math.sin(t * pace); r.y = -0.1 * Math.sin(t * pace); }
        else if (name === 'head_R') { r.x = -0.12 * Math.sin(t * pace); r.y = 0.1 * Math.sin(t * pace); }
        else if (name === 'tail') { r.y = 0.34 * Math.sin(t * pace - 0.8); }
        else if (name.startsWith('leg_')) { r.x = amp * Math.sin(t * pace + phase); }
      } else if (clip === 'attack' || clip === 'attack_bite') {
        const ph = (((attackT % 1.15) + 1.15) % 1.15) / 1.15;
        const lunge = ph < 0.4 ? -Math.sin((ph / 0.4) * Math.PI * 0.5) : Math.sin(((ph - 0.4) / 0.6) * Math.PI);
        const strikeL = true;
        const strikeR = true;
        if (name === 'torso') r.x = 0.12 * lunge;
        else if (name === 'head_L' && strikeL) { r.x = 0.42 * lunge; r.y = 0.18 * lunge; }
        else if (name === 'head_R' && strikeR) { r.x = 0.46 * (clip === 'attack' ? -lunge : lunge); r.y = -0.18 * lunge; }
        else if (name === 'tail') r.y = 0.28 * lunge;
      } else if (clip === 'roar' || clip === 'special') {
        const pulse = Math.sin(actionT * 4.8);
        if (name === 'torso') r.x = -0.1;
        else if (name === 'head_L') { r.x = -0.32 + 0.08 * pulse; r.y = -0.22; }
        else if (name === 'head_R') { r.x = -0.28 - 0.08 * pulse; r.y = 0.22; }
        else if (name === 'tail') r.y = 0.36 * pulse;
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.8));
        if (name === 'torso') { p.y += VS * 0.8 * hop; p.z -= VS * 0.7 * hop; }
        else if (name === 'head_L' || name === 'head_R') r.x = -0.14 * hop;
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 7.2);
        if (name === 'torso') { r.x = -0.14; r.z = 0.07 * wob; }
        else if (name === 'head_L') r.y = -0.22 * wob;
        else if (name === 'head_R') r.y = 0.22 * wob;
      } else if (clip === 'sleep') {
        if (name === 'torso') { p.y -= VS * 5.0; }
        else if (name === 'head_L') { r.x = 0.45; r.y = -0.3; }
        else if (name === 'head_R') { r.x = 0.48; r.y = 0.3; }
      } else if (clip === 'death') {
        const fall = Math.min(1, Math.max(0, actionT / 0.9));
        const e = fall * fall * (3 - 2 * fall);
        if (name === 'torso') { r.z = 1.15 * e; p.y -= VS * 8.0 * e; }
        else if (name === 'head_L') { r.x = 0.45 * e; r.y = -0.4 * e; }
        else if (name === 'head_R') { r.x = 0.52 * e; r.y = 0.45 * e; }
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildMistfenTwoheadedBogHydraVisual(ctx = {}) {
  const form = ctx.look?.form || 'emerald_teal';
  const pal = form === 'jade_silt' ? P_JADE : P_EMERALD;
  const profile = buildHydraTorsoProfile();

  return buildMistfenCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: HYDRA_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHydraMotion,
    sculpt(part) {
      // 1. Armored mossy-emerald barrel torso + dorsal osteoderms + moss crust + glowing venom veins (3 draws)
      part('torso', 'root', [0, 22, 0], [-20, 10, -24], [20, 40, 26], 'scale', ({ loft, ellipsoid, rod }) => {
        loft(
          profile,
          -20,
          21,
          (x, y, z, v) => {
            if (v < -0.42 || y <= 16) {
              return { color: Math.floor(z / 3) % 2 === 0 ? pal.bellyMain(x, y, z) : pal.bellyShade(x, y, z), mat: 'scale' };
            }
            const ridge = Math.sin(z * 0.45 + Math.abs(x) * 0.25);
            if (v > 0.65) return { color: ridge > 0.2 ? pal.scaleBright(x, y, z) : pal.scaleDark(x, y, z), mat: 'scale' };
            return { color: ridge > 0.15 ? pal.scaleBright(x, y, z) : pal.scaleMid(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // Twin broad shoulder collars anchoring both serpent necks solidly
        for (const s of [-1, 1]) {
          ellipsoid(s * 7.8, 27.5, 16.5, 6.2, 5.4, 5.8, pal.scaleMid, 'scale');
          // Glowing pale-teal flank venom channels running along both ribbed sides!
          rod(
            [
              [s * 11.2, 23.5, -11.0, 1.5],
              [s * 12.6, 24.5, -1.0, 1.6],
              [s * 12.8, 26.0, 9.5, 1.6],
              [s * 10.6, 26.5, 17.5, 1.5],
            ],
            (_x, _y, z) => (Math.floor(z / 3) % 2 === 0 ? pal.venomMid : pal.venomCore),
            'emissive_rune',
          );
          // Irregular mossy bog crust draped down shoulders & flanks (`foliage`)
          rod(
            [
              [s * 4.5, 33.0, 10.5, 3.0],
              [s * 9.5, 31.8, 6.5, 2.8],
              [s * 12.0, 28.5, -2.0, 2.5],
              [s * 10.5, 24.5, -9.5, 2.0],
            ],
            (x, y, z) => (y >= 32 ? pal.mossLit(x, y, z) : hash3(x, y, z, 31) > 0.45 ? pal.mossMid(x, y, z) : pal.mossDeep(x, y, z)),
            'foliage',
          );
          rod(
            [
              [s * 7.5, 32.0, 0.0, 2.2],
              [s * 11.2, 29.0, -0.5, 1.9],
              [s * 12.2, 25.5, 0.5, 1.6],
            ],
            (x, y, z) => (y <= 27 ? pal.mossLit(x, y, z) : pal.mossDeep(x, y, z)),
            'foliage',
          );
        }

        // Jagged dorsal osteoderm plates down back spine
        for (let z = -15; z <= 14; z += 6) {
          ellipsoid(0, 32.5 + (z > 0 ? 1.0 : 0), z, 2.2, 3.0, 2.2, pal.scuteDark, 'scale');
        }
        // Central mossy carapace crest framing dorsal spikes
        ellipsoid(0, 31.5, -2.0, 8.8, 2.8, 12.5, (x, y, z) => (
          Math.abs(x) >= 4.5 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)
        ), 'foliage');
        // Glowing sternum venom crest between twin neck bases
        ellipsoid(0, 24.5, 20.6, 2.4, 3.0, 1.8, (x, y) => (
          Math.hypot(x, y - 24.5) <= 1.1 ? pal.venomCore : pal.venomMid
        ), 'emissive_rune');
      });

      // 2. Muscular sweeping armored swamp tail with dorsal crocodile fin crest (`scale`, 1 draw)
      part('tail', 'torso', [0, 20, -18], [-14, 4, -52], [14, 30, -14], 'scale', ({ rod, ellipsoid }) => {
        const tailNodes = [
          [0, 20.5, -17.5, 6.2],
          [1.8, 17.5, -26.0, 5.2],
          [5.0, 13.5, -34.5, 4.1],
          [4.2, 10.2, -42.5, 3.0],
          [0.5, 8.8, -48.5, 2.1],
        ];
        rod(
          tailNodes,
          (x, y, z, t) => {
            if (y <= 11.5 - t * 2) return pal.bellyShade(x, y, z);
            if (t > 0.72) return pal.frillMid(x, y, z);
            return Math.floor(z / 3) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleDark(x, y, z);
          },
          'scale',
        );
        // Serrated crocodile fin-scutes crowning the tail ridge
        for (let i = 1; i < tailNodes.length; i += 1) {
          const [tx, ty, tz, tr] = tailNodes[i];
          ellipsoid(tx, ty + tr + 1.2, tz, 1.3, 2.4, 1.8, i >= 3 ? pal.frillEdge : pal.scuteDark, 'scale');
        }
      });

      // 3. Left Serpent Head (elevated towering cobra pose, centered x = -17.5 for exact LOD1 symmetry!)
      part('head_L', 'torso', [-8, 28, 16], [-32, 22, 10], [0, 72, 52], 'scale', (helpers) => {
        drawSerpentHead({
          sideSign: -1,
          cx: -17.5,
          cy: 56.0,
          cz: 32.0,
          jawOpen: 1.6,
          neckNodes: [
            [-8.0, 28.0, 16.5, 4.8],
            [-13.0, 35.5, 21.0, 4.1],
            [-17.5, 43.5, 20.5, 3.7],
            [-17.5, 51.0, 25.0, 3.5],
            [-17.5, 55.5, 31.0, 3.9],
          ],
          pal,
          helpers,
        });
      });

      // 4. Right Serpent Head (lower lunging snapping pose, centered x = +17.5 for exact LOD1 symmetry!)
      part('head_R', 'torso', [8, 28, 16], [0, 22, 10], [32, 66, 56], 'scale', (helpers) => {
        drawSerpentHead({
          sideSign: 1,
          cx: 17.5,
          cy: 49.0,
          cz: 36.0,
          jawOpen: 2.2,
          neckNodes: [
            [8.0, 28.0, 16.5, 4.8],
            [13.0, 34.0, 22.0, 4.1],
            [17.5, 39.5, 24.0, 3.7],
            [17.5, 45.0, 29.0, 3.5],
            [17.5, 48.5, 35.0, 3.9],
          ],
          pal,
          helpers,
        });
      });

      // 5-8. Four thick armored reptilian legs + wide splayed webbed marsh feet (`scale`, 4 draws)
      const legs = [
        { name: 'leg_FL', sx: -1, zHip: 12, zFoot: 15 },
        { name: 'leg_FR', sx: 1, zHip: 12, zFoot: 15 },
        { name: 'leg_BL', sx: -1, zHip: -13, zFoot: -12 },
        { name: 'leg_BR', sx: 1, zHip: -13, zFoot: -12 },
      ];
      for (const leg of legs) {
        const s = leg.sx;
        const front = leg.zHip > 0;
        const lx0 = Math.min(s * 6, s * 24);
        const lx1 = Math.max(s * 6, s * 24);
        part(leg.name, 'torso', [s * 10, 20, leg.zHip], [lx0, 0, leg.zHip - 10], [lx1, 26, leg.zFoot + 10], 'scale', (helpers) => {
          helpers.rod(
            [
              [s * 10.0, 20.5, leg.zHip, 4.9],
              [s * 15.2, 13.0, leg.zHip + (front ? 1.5 : -2.2), 4.2],
              [s * 16.0, 5.5, leg.zFoot, 4.0],
            ],
            (x, y, z) => (y >= 14 ? pal.scaleMid(x, y, z) : pal.scaleDark(x, y, z)),
            'scale',
          );
          drawWebbedMarshFoot(helpers, s * 16, leg.zFoot, pal, front);
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMistfenCreatureEntry({
  id: ASSET_ID,
  name: '雾沼双头苍苔水蛇',
  nameEn: 'Mistfen Two-Headed Bog Hydra',
  lore: '盘踞于迷雾柳沼深水区的双首巨兽，重甲苍苔鳞躯缀满幽青毒腺纹路，两颗独立蛇首自宽肩分叉仰吐信子，松石扇褶怒张，四足蹼爪稳踏泥沼。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'large_marsh_hydra',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.915, y: 0, z: -1.5 }),
    max: Object.freeze({ x: 0.915, y: 1.98, z: 1.5 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'mistfen_hydra_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.88, y: 0, z: -1.42 }),
        max: Object.freeze({ x: 0.88, y: 2.0, z: 1.42 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'monster', 'hydra', 'swamp', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 172,
    ac: 15,
    speed: 9.5,
    abilities: { STR: 20, DEX: 12, CON: 20, INT: 3, WIS: 12, CHA: 7 },
    actions: ['twin_venom_bite', 'frill_acid_spray', 'marsh_tail_sweep'],
    xpReward: 1250,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head_l', parentBoneId: 'head_L', position: Object.freeze({ x: -0.27, y: 0.84, z: 0.84 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'head_r', parentBoneId: 'head_R', position: Object.freeze({ x: 0.27, y: 0.63, z: 0.96 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#0f241c', eyelidHex: '#15382e' },
    mouth: { bone: 'head', lipHex: '#265c40', backingHex: '#3b1f29' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#33f5d4' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 20, primary: 'scale', secondary: 'foliage', fixed: 'emissive_rune' },
  buildVisual: buildMistfenTwoheadedBogHydraVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
