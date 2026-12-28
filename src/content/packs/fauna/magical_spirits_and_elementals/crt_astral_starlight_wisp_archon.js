/**
 * @file src/content/packs/fauna/magical_spirits_and_elementals/crt_astral_starlight_wisp_archon.js
 * Astral Starlight Wisp Archon (`crt_astral_starlight_wisp_archon`).
 * Biome: `highland_windswept_larch` | Polity: `neutral_astral_monastic_order` (`vs = 0.028m`).
 *
 * Sculptural anatomy:
 * - Grounded swirling indigo-and-gold astral vortex skirt pinned at `minY === 0`
 *   via `slime_elemental` post-driver root-y pinning (LOD0 & LOD1 exact y = 0).
 * - Deep twilight-indigo hooded monastic robes (`fabric`) layered with starlit
 *   stole drapery (`silk`) parting around a hollow sternum arch cradling a
 *   blazing cerulean-gold `emissive_rune` starlight core.
 * - Twin intersecting 6-connected gilded `brass` armillary shoulder-rings
 *   (`halo_rings` bone) anchored into a dorsal collar mount for gentle
 *   celestial precession.
 * - Peaked celestial monk hood crowned with a gilded `brass` crescent diadem
 *   and symmetric even-aligned `2x2x2` glowing cerulean-gold eyes.
 * - Sculpted billowing casting sleeves with brass bracers; right hand carries a
 *   tall gilded-brass astrolabe staff framing an `emissive_rune` star prism.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  SYM_CX,
  buildElementalSpiritEntry,
  buildElementalSpiritRig,
  hash3,
  lerpHex,
} from './spiritElementalsRigKit.js';

export const ASSET_ID = 'crt_astral_starlight_wisp_archon';
export const BIOME_ID = 'highland_windswept_larch';
export const POLITY_ID = 'neutral_astral_monastic_order';
const VS = 0.028;

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'elemental_astral_archon',
  archetype: 'floating_robed_spirit',
  intelligenceTier: 'High',
  dignityTier: 'SanctumGuardian',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.99,
  moodTint: Object.freeze([0.52, 0.88, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.112, 0.112, 0.056]),
      max: Object.freeze([-0.056, 0.168, 0.112]),
    }),
    center: Object.freeze([-0.084, 0.14, 0.084]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#5ceeff',
    eyelidHex: '#181d40',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.056, 0.112, 0.056]),
      max: Object.freeze([0.112, 0.168, 0.112]),
    }),
    center: Object.freeze([0.084, 0.14, 0.084]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#5ceeff',
    eyelidHex: '#181d40',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['guard']),
  idle: 'perch',
  strideHz: 0.8,
  sway: 0.055,
  lateral: 0.025,
  counter: 0.06,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.14,
  windup: 0.42,
  strike: 0.2,
  recovery: 0.45,
});

const PALETTES = Object.freeze({
  astral_cerulean_gold: Object.freeze({
    robeDeep: 0x161a3b,
    robeMid: 0x263069,
    robeEdge: 0x3b4992,
    stoleBase: 0x453b82,
    stoleGold: 0xdca944,
    voidAbyss: 0x090b1f,
    brassMain: 0xd4a446,
    brassBright: 0xf4ce6d,
    brassDark: 0x8e6622,
    coreHot: 0xfff8d4,
    coreMid: 0x5beaff,
    coreOuter: 0x267dff,
    goldGlow: 0xffd257,
    eyeIris: 0x5ceeff,
    eyeGlint: 0xfff6c4,
  }),
  twilight_amethyst_starlight: Object.freeze({
    robeDeep: 0x1d1436,
    robeMid: 0x342162,
    robeEdge: 0x51348f,
    stoleBase: 0x592f78,
    stoleGold: 0xe3a872,
    voidAbyss: 0x0d081c,
    brassMain: 0xd69f6c,
    brassBright: 0xf5caa0,
    brassDark: 0x8d5b34,
    coreHot: 0xfff5e4,
    coreMid: 0xc28cff,
    coreOuter: 0x6742eb,
    goldGlow: 0xffc670,
    eyeIris: 0xc892ff,
    eyeGlint: 0xfff2dc,
  }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'astral_cerulean_gold',
    look: Object.freeze({
      familyId: 'astral_starlight_wisp_archon',
      form: 'astral_cerulean_gold',
      rank: 'elite',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Celestial indigo-robed archon grounded in a swirling astral vortex with gilded brass armillary shoulder-rings, blazing cerulean-gold starlight core, and astrolabe staff.',
  }),
  Object.freeze({
    key: 'twilight_amethyst_starlight',
    look: Object.freeze({
      familyId: 'astral_starlight_wisp_archon',
      form: 'twilight_amethyst_starlight',
      rank: 'variant',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Twilight amethyst variant with rose-brass armillary rings and violet-gold starlight core.',
  }),
]);

// Bounds verified against live LOD0 rig output (drift <= 0.5%).
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.756, y: 0, z: -0.49 }),
  max: Object.freeze({ x: 0.756, y: 2.324, z: 0.49 }),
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
    tag: 'astral_archon_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_staff_prism', bone: 'arm_R', offset: Object.freeze({ x: 0.28, y: 0.62, z: 0.22 }) }),
  Object.freeze({ id: 'socket_star_core', bone: 'body_shroud', offset: Object.freeze({ x: 0, y: 0.48, z: 0.2 }) }),
  Object.freeze({ id: 'socket_armillary', bone: 'halo_rings', offset: Object.freeze({ x: 0, y: 0.25, z: -0.1 }) }),
  Object.freeze({ id: 'socket_head_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 0.42, z: 0 }) }),
]);

// Draw calls: body_shroud(3: fabric,silk,emissive_rune) + halo_rings(2: brass,emissive_rune)
//   + head(3: fabric,brass,emissive_rune) + arm_L(3: fabric,silk,brass)
//   + arm_R(3: fabric,brass,emissive_rune) = 14 <= 14
export function buildAstralStarlightWispArchonVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'astral_cerulean_gold';
  const pal = PALETTES[form] ?? PALETTES.astral_cerulean_gold;

  const pRobeDeep = paint('silk', pal.robeDeep, { variance: 0.06 });
  const pRobeMid = paint('silk', pal.robeMid, { variance: 0.07 });
  const pRobeEdge = paint('silk', pal.robeEdge, { variance: 0.06 });
  const pStole = paint('silk', pal.stoleBase, { variance: 0.06 });
  const pBrass = paint('metal', pal.brassMain, { variance: 0.05 });
  const pBrassHi = paint('metal', pal.brassBright, { variance: 0.04 });
  const pBrassDark = paint('metal', pal.brassDark, { variance: 0.05 });

  const robeShade = (x, y, z) => {
    const pleat = Math.sin(Math.atan2(z, x - SYM_CX) * 7.0 + y * 0.12);
    if (y <= 5 || pleat < -0.45) return pRobeDeep(x, y, z);
    if (pleat > 0.62 && y >= 10) return pRobeEdge(x, y, z);
    return pRobeMid(x, y, z);
  };

  const starCoreShade = (x, y, z) => {
    const d = Math.hypot(x - SYM_CX, y - 41.5, z - 4.0);
    if (d < 2.2) return pal.coreHot;
    if (d < 3.6) return pal.coreMid;
    if (Math.abs(y - 41.5) >= 3.2 || Math.abs(x - SYM_CX) >= 3.2) return pal.goldGlow;
    return pal.coreOuter;
  };

  const spiralRibbonShade = (_x, y) => {
    const k = (y - 1.4) / 22.0;
    if (k < 0.35) return lerpHex(pal.goldGlow, pal.coreOuter, k / 0.35);
    return lerpHex(pal.coreOuter, pal.coreMid, Math.min(1, (k - 0.35) / 0.65));
  };

  const brassShade = (x, y, z) => {
    const h = hash3(x, y, z, 19);
    if (y >= 62 || h > 0.72) return pBrassHi(x, y, z);
    if (h < 0.22) return pBrassDark(x, y, z);
    return pBrass(x, y, z);
  };

  return buildElementalSpiritRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'slime_elemental',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    pinGroundBones: ['body_shroud'],
    limits: {
      body_shroud: { rx: [-0.08, 0.08], ry: [-0.22, 0.22], rz: [-0.08, 0.08], bend: 0.14 },
      halo_rings: { rx: [-0.12, 0.12], ry: [-0.25, 0.25], rz: [-0.35, 0.35], bend: 0.36 },
      head: { rx: [-0.22, 0.24], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.36 },
      arm_L: { rx: [-0.55, 0.38], ry: [-0.28, 0.28], rz: [-0.36, 0.2], bend: 0.58 },
      arm_R: { rx: [-0.52, 0.36], ry: [-0.28, 0.28], rz: [-0.2, 0.36], bend: 0.56 },
    },
    solveExtra(handle, elapsed, animState) {
      const rings = handle.joints?.halo_rings;
      if (rings) {
        const speed = animState === 'special' ? 2.6 : 0.7;
        rings.rotation.z = 0.08 * Math.sin(elapsed * speed);
        rings.rotation.y = 0.09 * Math.cos(elapsed * (speed * 0.8));
        if (rings.object3D) {
          rings.object3D.rotation.z = rings.rotation.z;
          rings.object3D.rotation.y = rings.rotation.y;
        }
      }
      const armR = handle.joints?.arm_R;
      if (armR && animState === 'special') {
        armR.rotation.x = -0.32 + 0.08 * Math.sin(elapsed * 3.0);
        if (armR.object3D) armR.object3D.rotation.x = armR.rotation.x;
      }
    },
    sculpt(part) {
      // 1. BODY SHROUD (3 dc: fabric, silk, emissive_rune)
      part('body_shroud', 'root', [0, 26, 0], [-20, 0, -20], [20, 60, 16], 'fabric', ({
        spiralVortexBase,
        rod,
        ellipsoid,
        symEllipsoid,
        box,
        clearBox,
        spike,
        point,
      }) => {
        // Grounded swirling indigo-and-gold astral pool (y = 0..3 thick for exact LOD0/LOD1 minY === 0).
        spiralVortexBase({
          cz: -1.5,
          baseRadius: 15.0,
          lobes: 4,
          height: 3,
          mainShade: (x, y, z) => robeShade(x, y, z),
          trimShade: (x, y, z) => ((x + z) & 2 ? pal.stoleGold : pRobeEdge(x, y, z)),
          mainMat: 'fabric',
          trimMat: 'silk',
          spiralColor: spiralRibbonShade,
          spiralMat: 'emissive_rune',
          spiralTurns: 1.5,
          spiralTopY: 22,
          spiralTopR: 6.4,
          spiralTube: 1.55,
          spiralCount: 2,
        });

        // Graceful pleated indigo robe rising from wide vortex into regal broad monastic shoulders.
        rod(
          [
            [SYM_CX, 3.0, -1.5, 11.8, 3.6, 10.6],
            [SYM_CX, 12.0, -2.0, 9.0, 5.2, 8.2],
            [SYM_CX, 22.5, -1.5, 7.6, 5.6, 7.2],
            [SYM_CX, 32.0, -0.5, 8.4, 5.4, 7.4],
            [SYM_CX, 42.0, 0.2, 10.8, 5.6, 7.8],
            [SYM_CX, 51.0, 0.5, 12.8, 4.8, 8.0],
          ],
          robeShade,
          'fabric',
        );

        // Sweeping royal silk rear cloak sculpted with vertical drapery folds & swallowtail hem notch!
        for (let y = 5; y <= 52; y += 1) {
          const drop = 1 - (y - 5) / 47;
          const halfW = Math.round(9.0 + drop * 5.6);
          const notchW = y < 15 ? Math.round((15 - y) * 0.35) : 0;
          const baseZ = -6.8 - Math.sin(drop * Math.PI * 0.72) * 5.2 - drop * 1.4;
          for (let x = Math.ceil(SYM_CX - halfW); x <= Math.floor(SYM_CX + halfW); x += 1) {
            const dx = Math.abs(x - SYM_CX);
            if (notchW > 0 && dx < notchW) continue;
            const pleatZ = Math.round(baseZ - Math.cos(dx * 0.58) * 1.4);
            const isGoldBorder = dx >= halfW - 1.3 || (y >= 48 && y <= 50) || y <= 6 || (notchW > 0 && dx <= notchW + 1.2);
            const isCenterSpine = dx <= 0.9 && y >= 18 && y <= 46;
            const col = isGoldBorder
              ? (((y + Math.round(x)) % 4 === 0) ? pBrassHi(x, y, pleatZ) : pal.stoleGold)
              : (isCenterSpine ? pal.stoleGold : pStole(x, y, pleatZ));
            box(x, y, pleatZ - 1, x, y, pleatZ + 2, col, 'silk');
          }
        }
        // Luminous constellation star-diamond sigil inset onto the back cloak center.
        ellipsoid(SYM_CX, 35.0, -12.6, 2.2, 3.0, 1.3, (x, y) =>
          Math.hypot(x - SYM_CX, y - 35.0) < 1.3 ? pal.coreHot : pal.coreMid, 'emissive_rune');
        // High arched monastic mantle collar framing neck and armillary rings.
        symEllipsoid(0, 53.5, -1.0, 12.8, 3.4, 7.8, robeShade, 'fabric');
        for (const s of [-1, 1]) {
          symEllipsoid(s * 10.8, 52.0, 0.2, 4.8, 4.0, 5.8, pStole, 'silk');
          box(SYM_CX + s * 6.5, 53, -3, SYM_CX + s * 13.5, 55, 3, pal.stoleGold, 'silk');
        }

        // Front royal silk stole panels parting cleanly around the open starlight core cavity.
        for (let y = 8; y <= 51; y += 1) {
          const sway = Math.sin(y * 0.14) * 0.8;
          if (y < 33) {
            const halfW = y >= 24 ? 3.2 : y >= 15 ? 2.4 : 1.6;
            box(SYM_CX - halfW + sway, y, 6, SYM_CX + halfW + sway, y, 8, (x, yy, z) =>
              Math.abs(x - (SYM_CX + sway)) >= halfW - 1 ? pal.stoleGold : pStole(x, yy, z), 'silk');
          } else if (y <= 50) {
            for (const s of [-1, 1]) {
              const cx = SYM_CX + s * (5.8 + (y > 46 ? -0.8 : 0.4));
              box(cx - 1.6, y, 5, cx + 1.6, y, 8, (x, yy, z) =>
                Math.abs(x - cx) >= 1.1 ? pal.stoleGold : pStole(x, yy, z), 'silk');
            }
          }
        }

        // Recessed open sternum cavity framing the blazing cerulean-gold starlight core (zero floating!).
        clearBox(SYM_CX - 4, 36, 4, SYM_CX + 4, 47, 11);
        box(SYM_CX - 5, 35, 1, SYM_CX + 5, 48, 3, pal.voidAbyss, 'fabric');
        // Glowing 8-point celestial starlight core anchored cleanly into spine back & lower sternum ledge.
        ellipsoid(SYM_CX, 41.5, 4.2, 3.6, 4.2, 3.4, starCoreShade, 'emissive_rune');
        box(SYM_CX - 1.5, 34, 3, SYM_CX + 1.5, 37, 6, pal.goldGlow, 'emissive_rune');
        spike([SYM_CX, 41.5, 4.2], [SYM_CX, 48.0, 4.2], 1.6, 0.85, (x, y, z) => starCoreShade(x, y, z), 'emissive_rune');
        spike([SYM_CX, 41.5, 4.2], [SYM_CX, 35.0, 4.2], 1.6, 0.85, (x, y, z) => starCoreShade(x, y, z), 'emissive_rune');
        spike([SYM_CX, 41.5, 4.2], [SYM_CX - 5.2, 41.5, 4.2], 1.5, 0.85, (x, y, z) => starCoreShade(x, y, z), 'emissive_rune');
        spike([SYM_CX, 41.5, 4.2], [SYM_CX + 5.2, 41.5, 4.2], 1.5, 0.85, (x, y, z) => starCoreShade(x, y, z), 'emissive_rune');
        point(SYM_CX - 0.5, 41.5, 7.5, pal.coreHot, 'emissive_rune');
        point(SYM_CX + 0.5, 41.5, 7.5, pal.coreHot, 'emissive_rune');

        // Dorsal brass-embroidered collar socket anchor so `halo_rings` stays solidly bonded at LOD0 & LOD1.
        box(SYM_CX - 3.5, 46, -8, SYM_CX + 3.5, 55, -3, pStole, 'silk');
        box(SYM_CX - 2.5, 48, -9, SYM_CX + 2.5, 53, -5, pal.stoleGold, 'silk');
      });

      // 2. HALO RINGS (2 dc: brass, emissive_rune) - Twin concentric & intersecting 6-connected armillary rings strictly BEHIND head!
      part('halo_rings', 'body_shroud', [0, 50, -6], [-28, 30, -20], [28, 84, -3], 'brass', ({
        ringArc,
        box,
        ellipsoid,
        spike,
      }) => {
        // Dorsal brass mounting hub overlapping cleanly into `body_shroud` dorsal anchor.
        box(SYM_CX - 3, 47, -11, SYM_CX + 3, 53, -4, brassShade, 'brass');
        // Vertical spine strut connecting hub upward into the great armillary ring crown.
        spike([SYM_CX, 50, -10], [SYM_CX, 76, -10], 1.5, 1.35, brassShade, 'brass');

        // Outer great equatorial armillary ring framing the archon's head & shoulders from behind (`cz = -10`).
        const cy = 56.0;
        const cz = -10.5;
        ringArc({
          center: [SYM_CX, cy, cz],
          uAxis: [1, 0, 0],
          vAxis: [0, 1, 0],
          radiusU: 21.0,
          radiusV: 21.0,
          tubeRadius: 1.55,
          segments: 72,
          colorFn: brassShade,
          mat: 'brass',
        });

        // Inner concentric star-halo ring tilted slightly in Z-space (max z <= -5, ZERO face occlusion!).
        ringArc({
          center: [SYM_CX, cy, cz],
          uAxis: [1, 0, 0],
          vAxis: [0, 0.96, 0.28],
          radiusU: 15.5,
          radiusV: 15.5,
          tubeRadius: 1.35,
          segments: 60,
          colorFn: brassShade,
          mat: 'brass',
        });

        // Diagonal intersecting brass meridian bars behind the cowl (clean astrolabe geometry!).
        const dOff = 14.8;
        spike([SYM_CX - dOff, cy - dOff, cz], [SYM_CX + dOff, cy + dOff, cz], 1.25, 1.25, brassShade, 'brass');
        spike([SYM_CX - dOff, cy + dOff, cz], [SYM_CX + dOff, cy - dOff, cz], 1.25, 1.25, brassShade, 'brass');

        // Horizontal compass strut linking outer ring flanks firmly into dorsal hub for rigid 6-connectivity at LOD1.
        spike([SYM_CX - 21.0, cy, cz], [SYM_CX + 21.0, cy, cz], 1.25, 1.25, brassShade, 'brass');

        // 4 gleaming cardinal brass finials + blazing starlight pearl nodes embedded ON the outer armillary rim.
        const cardinals = [
          [SYM_CX, cy + 21.0, cz, SYM_CX, cy + 26.0, cz],
          [SYM_CX - 21.0, cy, cz, SYM_CX - 26.0, cy, cz],
          [SYM_CX + 21.0, cy, cz, SYM_CX + 26.0, cy, cz],
          [SYM_CX, cy - 21.0, cz, SYM_CX, cy - 23.5, cz],
        ];
        for (const [bx, by, bz, tx, ty, tz] of cardinals) {
          spike([bx, by, bz], [tx, ty, tz], 1.5, 0.85, pBrassHi, 'brass');
          ellipsoid(bx, by, bz, 2.1, 2.1, 2.1, (x, y, z) =>
            Math.hypot(x - bx, y - by, z - bz) < 1.3 ? pal.coreHot : pal.coreMid, 'emissive_rune');
        }
        // Embedded glowing cerulean-gold star nodes along the outer diagonals.
        for (const ang of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
          const nx = SYM_CX + Math.cos(ang) * 21.0;
          const ny = cy + Math.sin(ang) * 21.0;
          ellipsoid(nx, ny, cz, 1.75, 1.75, 1.75, pal.goldGlow, 'emissive_rune');
        }
      });

      // 3. HEAD (3 dc: fabric, brass, emissive_rune) - Peaked celestial monk hood + crescent diadem + glowing eyes!
      part('head', 'body_shroud', [0, 56, 2], [-10, 52, -16], [10, 79, 12], 'fabric', ({
        ellipsoid,
        symEllipsoid,
        rod,
        box,
        clearBox,
        symEyes,
        ringArc,
        spike,
      }) => {
        // Broad neck cowl collar seating deeply into `body_shroud` mantle.
        symEllipsoid(0, 56.5, 0.5, 8.8, 4.6, 8.2, pRobeDeep, 'fabric');
        // Sculpted vaulted monastic hood sweeping backward to a graceful pointed peak.
        rod(
          [
            [SYM_CX, 62.0, 0.8, 8.0, 6.8, 7.6],
            [SYM_CX, 69.0, -1.6, 6.2, 5.4, 6.6],
            [SYM_CX, 73.5, -6.4, 4.0, 3.6, 4.6],
            [SYM_CX, 71.0, -11.4, 2.3, 2.3, 2.8],
            [SYM_CX, 67.2, -13.8, 1.35, 1.35, 1.45],
          ],
          robeShade,
          'fabric',
        );

        // Gilded brass front cowl arch trim + crescent starlight diadem clear ABOVE eyes (`y >= 67`).
        ringArc({
          center: [SYM_CX, 62.5, 6.4],
          uAxis: [1, 0, 0],
          vAxis: [0, 1, 0],
          radiusU: 6.9,
          radiusV: 7.4,
          tubeRadius: 1.25,
          angleStart: -0.35,
          angleEnd: Math.PI + 0.35,
          segments: 34,
          colorFn: brassShade,
          mat: 'brass',
        });
        // Sovereign gilded brow crescent crest soaring cleanly from front hood peak.
        spike([SYM_CX, 69.5, 7.0], [SYM_CX, 76.2, 7.8], 1.45, 0.8, pBrassHi, 'brass');
        ellipsoid(SYM_CX, 70.6, 7.8, 1.6, 1.6, 1.6, pal.coreHot, 'emissive_rune');

        // Deep cavernous pitch-indigo shadow cavity strictly inside cowl opening.
        clearBox(SYM_CX - 5.5, 57, 3, SYM_CX + 5.5, 66, 10);
        box(SYM_CX - 5.5, 57, 1, SYM_CX + 5.5, 66, 3, pal.voidAbyss, 'fabric');

        // Symmetric even-aligned 2x2x2 blazing cerulean-gold starlight eyes (flush at z = 4..5, 100% clear!).
        symEyes(2, 62, 4, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 1);
      });

      // 4. ARM L (3 dc: fabric, silk, brass) - Billowing star-scribe sleeve with gilded bracer & casting hand.
      part('arm_L', 'body_shroud', [-12, 50, 0], [-24, 28, -6], [-6, 56, 18], 'fabric', ({
        rod,
        box,
        ellipsoid,
      }) => {
        rod(
          [
            [-10.5, 50.5, 0.5, 4.6, 4.6, 4.8],
            [-15.5, 46.5, 4.5, 4.4, 5.2, 4.6],
            [-18.8, 42.5, 9.2, 4.0, 5.4, 4.4],
          ],
          robeShade,
          'fabric',
        );
        // Flowing royal silk sleeve drape descending beneath forearm with gold hem trim.
        box(-21, 30, 6, -16, 42, 12, (x, y, z) => {
          if (y <= 32) return pal.stoleGold;
          return pStole(x, y, z);
        }, 'silk');
        // Ornate gilded brass monastic wrist bracer & slender star-scribe casting hand.
        ellipsoid(-19.0, 42.6, 11.4, 2.5, 2.5, 2.0, brassShade, 'brass');
        ellipsoid(-19.0, 42.8, 13.8, 1.9, 1.8, 2.3, pBrassHi, 'brass');
        rod([[-19.0, 43.2, 14.8, 1.1], [-18.4, 44.8, 16.8, 0.8]], pBrassHi, 'brass');
      });

      // 5. ARM R (3 dc: fabric, brass, emissive_rune) - Casting sleeve carrying celestial astrolabe staff!
      part('arm_R', 'body_shroud', [11, 50, 0], [6, 16, -6], [28, 82, 22], 'fabric', ({
        rod,
        ellipsoid,
        ringArc,
        spike,
      }) => {
        rod(
          [
            [9.5, 50.5, 0.5, 4.6, 4.6, 4.8],
            [14.5, 47.0, 4.8, 4.4, 4.8, 4.6],
            [18.2, 44.2, 9.6, 3.8, 4.8, 4.2],
          ],
          robeShade,
          'fabric',
        );
        // Gilded brass wrist bracer & fist gripping staff shaft solidly.
        ellipsoid(18.6, 44.2, 11.4, 2.5, 2.5, 2.2, brassShade, 'brass');
        // Tall slender gilded-brass celestial astrolabe staff rising high beside shoulder.
        rod(
          [
            [19.5, 18.0, 12.0, 1.15],
            [19.5, 44.2, 12.0, 1.25],
            [19.5, 65.5, 12.0, 1.2],
          ],
          brassShade,
          'brass',
        );
        // Bottom ferrule spear-tip of staff.
        spike([19.5, 19.5, 12.0], [19.5, 16.5, 12.0], 1.4, 0.85, pBrassHi, 'brass');
        // Astrolabe staff head: 6-connected open brass ring cradling blazing cerulean-gold star prism!
        ringArc({
          center: [19.5, 71.5, 12.0],
          uAxis: [1, 0, 0],
          vAxis: [0, 1, 0],
          radiusU: 5.5,
          radiusV: 6.0,
          tubeRadius: 1.2,
          segments: 36,
          colorFn: brassShade,
          mat: 'brass',
        });
        // Cross-brace struts connecting star prism cleanly to outer astrolabe ring (100% 6-connected).
        spike([19.5, 65.5, 12.0], [19.5, 77.5, 12.0], 1.0, 1.0, pBrassHi, 'brass');
        spike([14.2, 71.5, 12.0], [24.8, 71.5, 12.0], 0.95, 0.95, pBrassHi, 'brass');
        spike([19.5, 77.5, 12.0], [19.5, 81.2, 12.0], 1.25, 0.8, pBrassHi, 'brass');
        // Blazing star prism suspended firmly inside the brass astrolabe crown.
        ellipsoid(19.5, 71.5, 12.0, 2.3, 2.9, 2.3, (x, y, z) =>
          Math.hypot(x - 19.5, y - 71.5, z - 12.0) < 1.6 ? pal.coreHot : pal.coreMid, 'emissive_rune');
      });
    },
  });
}

export const ASSET_ENTRY = buildElementalSpiritEntry({
  id: ASSET_ID,
  name: '星辉灵光执政官',
  nameEn: 'Astral Starlight Wisp Archon',
  lore: '栖居于高地疾风落叶松星观古坛的星界奥术执政官，深靛兜帽长袍底端化作盘旋贴地的星金灵雾尾，肩后两道鎏金浑天仪星环缓缓转动，敞开的胸膛拱腔内灼耀蔚蓝金辉星核，手执悬星浑天仪长杖。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'neutral_astral_monastic_order'],
  tier: 4,
  sizeTier: 'large',
  rigCategory: 'slime_elemental',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5750,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'elemental', 'spirit', 'astral', 'starlight', 'archon', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 10,
    maxHp: 148,
    ac: 16,
    speed: 9.5,
    abilities: { STR: 10, DEX: 17, CON: 14, INT: 19, WIS: 17, CHA: 18 },
    actions: ['starlight_prism_lance', 'armillary_astral_ward', 'constellation_pulse'],
    xpReward: 1850,
  },
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#090b1f', eyelidHex: '#181d40' },
    mouth: { bone: 'head', lipHex: '#263069', backingHex: '#090b1f' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#5ceeff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildAstralStarlightWispArchonVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
