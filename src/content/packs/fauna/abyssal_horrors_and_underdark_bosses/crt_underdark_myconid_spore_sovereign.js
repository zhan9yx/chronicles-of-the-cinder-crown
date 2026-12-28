/**
 * @file src/content/packs/fauna/abyssal_horrors_and_underdark_bosses/crt_underdark_myconid_spore_sovereign.js
 * Underdark Myconid Spore Sovereign (`crt_underdark_myconid_spore_sovereign`).
 * Biome: `underdark_mycelium_cavern` (vs = 0.034m).
 *
 * Towering ancient fungal monarch boss (`biped`, 6 bones, 14 drawCalls):
 * - Broad tiered royal violet-and-cream glowing spore-cap crown (`glaze`) tilted
 *   upward in front to reveal vivid radial cyan gill-rings (`emissive_rune`) and
 *   crowned by a secondary royal dome and spired fungal mitre tines.
 * - Fibrous root-braided ancient mycelium torso (`timber`) draped with hanging
 *   cave-moss fronds (`foliage`), tiered shelf-fungus pauldrons (`glaze` +
 *   `emissive_rune` underside gills), and glowing spore-heart chest fissures.
 * - Twin blazing pale-aqua eyes (`emissive_rune`, 4x2x4, even-aligned) nestled
 *   unobstructed under the spore-cap rim.
 * - Right arm wields a Living Spore-Crook Sovereign Scepter (`timber`, `glaze`,
 *   `emissive_rune` glowing lantern orb); left arm armored with shelf-fungi.
 * - Gnarled mossy buttress-root legs grounded cleanly at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  BOSS_BIPED_ACTIONS,
  DEFAULT_BOSS_BIPED_LIMITS,
  attachBipedBossMotion,
  buildAbyssalBossEntry,
  buildAbyssalBossRig,
  hash3,
  lerpHex,
  makeSymEyeSockets,
} from './abyssalBossRigKit.js';

export const ASSET_ID = 'crt_underdark_myconid_spore_sovereign';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'myconid_fungal_monarch',
  archetype: 'towering_fungal_biped',
  intelligenceTier: 'High',
  dignityTier: 'UnderdarkDelveBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.45, 0.98, 1.0]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xEven: 2,
  yEven: 58,
  zEven: 6,
  width: 4,
  height: 2,
  depth: 4,
  headPivotY: 56,
  headPivotZ: 2,
  vs: VS,
  irisHex: '#6ff7ff',
  eyelidHex: '#2f2440',
  pupilShape: 'Round',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.72,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.048,
  breathHz: 0.28,
  breath: 0.015,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.20,
  recovery: 0.48,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sovereign_imperial_violet',
    look: Object.freeze({ form: 'imperial_violet', biome: BIOME_ID }),
    summaryZh: '幽菌王冕孢子君王：紫靛双层斑点菌冠、青辉菌褶环、古根苔甲与灵光权杖',
  }),
  Object.freeze({
    id: 'sovereign_crimson_elder',
    look: Object.freeze({ form: 'crimson_elder', biome: 'deepwell_underdark_cavern' }),
    summaryZh: '赤伞古觉醒孢子君王：绛紫金斑巨冠、翠青孢子灯核、灰白老根躯与幽苔披挂',
  }),
]);

const P_VIOLET = Object.freeze({
  rootDeep: paint('timber', 0x261d2e, { variance: 0.05 }),
  rootMid: paint('timber', 0x433552, { variance: 0.06 }),
  rootLight: paint('timber', 0x73637d, { variance: 0.05 }),
  stalkCream: paint('timber', 0xa698b0, { variance: 0.05 }),
  mossDeep: paint('plaster', 0x1c4a38, { variance: 0.06 }),
  mossMid: paint('plaster', 0x337855, { variance: 0.06 }),
  mossLit: paint('plaster', 0x62ab7a, { variance: 0.05 }),
  capDeep: paint('glaze', 0x2f184a, { variance: 0.05 }),
  capMid: paint('glaze', 0x5c2e8a, { variance: 0.06 }),
  capLit: paint('glaze', 0x8b4fbf, { variance: 0.05 }),
  capRim: paint('glaze', 0xb685db, { variance: 0.04 }),
  spotCream: paint('glaze', 0xf0e4d2, { variance: 0.03 }),
  gillDeep: 0x18a3bd,
  gillMid: 0x4cecff,
  gillCore: 0xd1fbff,
  eyeIris: 0x6ff7ff,
  eyePupil: 0x0b3947,
  eyeGlint: 0xebffff,
  footMossHex: 0x3b6e4e,
  footRootHex: 0x3b2e47,
});

const P_CRIMSON = Object.freeze({
  ...P_VIOLET,
  rootDeep: paint('timber', 0x2d2427, { variance: 0.05 }),
  rootMid: paint('timber', 0x59494c, { variance: 0.06 }),
  rootLight: paint('timber', 0x8f7d7a, { variance: 0.05 }),
  stalkCream: paint('timber', 0xc2b2a5, { variance: 0.05 }),
  capDeep: paint('glaze', 0x47122c, { variance: 0.05 }),
  capMid: paint('glaze', 0x7d2147, { variance: 0.06 }),
  capLit: paint('glaze', 0xb33b67, { variance: 0.05 }),
  capRim: paint('glaze', 0xde7a94, { variance: 0.04 }),
  spotCream: paint('glaze', 0xf5e2b5, { variance: 0.03 }),
  mossMid: paint('plaster', 0x2b7a6b, { variance: 0.06 }),
  mossLit: paint('plaster', 0x5ec2ad, { variance: 0.05 }),
  gillDeep: 0x17b08e,
  gillMid: 0x5effd1,
  gillCore: 0xdcffef,
  eyeIris: 0x75ffdc,
  footMossHex: 0x326e62,
});

function buildMyconidSovereignVisual(ctx = {}) {
  const form = ctx.look?.form || 'imperial_violet';
  const pal = form === 'crimson_elder' ? P_CRIMSON : P_VIOLET;
  const HC = -0.5;

  return buildAbyssalBossRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: BOSS_BIPED_ACTIONS,
    limits: DEFAULT_BOSS_BIPED_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: (handle) => attachBipedBossMotion(handle, VS, { heaveMul: 0.28, speed: 1.75, swingMul: 0.90 }),
    sculpt(part) {
      // 1. Torso: root-braided ancient trunk + moss mantle + tiered shelf-fungus pauldrons + glowing spore-heart ring (4 draws)
      part('torso', 'root', [0, 34, 0], [-26, 14, -18], [26, 62, 16], 'timber', ({ torsoLoft, ellipsoid, box, rod, point }) => {
        torsoLoft(
          [
            { y: 18, cx: HC, cz: 0, rx: 10.5, rzF: 8.2, rzB: 8.2, p: 2.3 },
            { y: 27, cx: HC, cz: 0.5, rx: 9.2, rzF: 7.5, rzB: 7.6, p: 2.2 },
            { y: 39, cx: HC, cz: 1.0, rx: 12.6, rzF: 9.6, rzB: 9.8, p: 2.2 },
            { y: 49, cx: HC, cz: 0.8, rx: 14.8, rzF: 10.4, rzB: 10.6, p: 2.25 },
            { y: 56, cx: HC, cz: 1.2, rx: 9.0, rzF: 7.4, rzB: 7.8, p: 2.15 },
          ],
          (x, y, z, nx, nz) => {
            const ang = Math.atan2(nz, nx);
            // Helical fibrous braided mycelium cords running organically up trunk
            const twist = Math.sin(y * 0.42 + ang * 4.0) * 0.5 + Math.cos(y * 0.26 - ang * 3.0) * 0.5;
            if (y >= 34 && y <= 46 && nz > 0.72) {
              const dr = Math.hypot((x - HC) * 0.9, y - 40);
              if (dr >= 2.2 && dr <= 4.3) {
                return { color: dr < 3.3 ? pal.gillCore : pal.gillMid, mat: 'emissive_rune' };
              }
              if (dr < 2.2) return { color: pal.rootDeep(x, y, z), mat: 'timber' };
            }
            if (twist > 0.55) return { color: pal.stalkCream(x, y, z), mat: 'timber' };
            if (twist > 0.05) return { color: pal.rootLight(x, y, z), mat: 'timber' };
            if (twist > -0.45) return { color: pal.rootMid(x, y, z), mat: 'timber' };
            return { color: pal.rootDeep(x, y, z), mat: 'timber' };
          },
          'timber',
        );

        // Glowing central spore-core heart behind recessed ring
        ellipsoid(HC, 40, 9.6, 2.5, 2.8, 1.4, (_x, y, _z, nx, ny) => (
          Math.hypot(nx, ny) < 0.45 ? pal.gillCore : y > 40 ? pal.gillMid : pal.gillDeep
        ), 'emissive_rune');

        // Braided thick shoulder-to-waist root ribs gripping the chest
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 9.5, 52, 4.5, 2.6],
              [HC + s * 6.5, 43, 8.8, 2.3],
              [HC + s * 4.2, 33, 8.2, 2.0],
              [HC + s * 5.8, 23, 6.2, 2.2],
            ],
            (_x, y, z, t) => (t > 0.35 && t < 0.65 ? pal.rootLight(0, y, z) : pal.rootMid(0, y, z)),
            'timber',
          );
        }

        // Hanging ancient cave-moss shoulder mantle & scalloped trailing vine cloak (`foliage`)
        for (let i = -13; i <= 12; i += 1) {
          const edgeDist = Math.abs(i + 0.5) / 13.5;
          const tassel = Math.sin((i + 13) * 1.15) * 4.5 + hash3(i, 3, 7, 17) * 5.0;
          const drop = Math.max(8, Math.round(16 + 10 * (1 - edgeDist * edgeDist) + tassel));
          const x = HC + i;
          const zBack = -9 - Math.round(2.0 * Math.cos(edgeDist * Math.PI * 0.5));
          for (let y = 52; y >= 52 - drop; y -= 1) {
            const t = (52 - y) / drop;
            const rib = Math.sin((i + 0.5) * 0.9 + y * 0.14);
            const c = t < 0.22 || rib > 0.68 ? pal.mossLit : t < 0.72 ? pal.mossMid : pal.mossDeep;
            point(x, y, zBack, c, 'foliage');
            if (t < 0.82 || i % 2 === 0) point(x, y, zBack + 1, pal.mossDeep, 'foliage');
            if (rib > 0.45 && t > 0.15 && t < 0.75) point(x, y, zBack - 1, t < 0.35 ? pal.mossLit : pal.mossMid, 'foliage');
          }
        }
        // Draped moss fringe around upper collarbone and loin-root skirt
        for (const s of [-1, 1]) {
          ellipsoid(HC + s * 11.2, 52.0, -0.5, 5.2, 2.6, 8.4, (x, y, z) => (
            y >= 53 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)
          ), 'foliage');
        }
        box(HC - 8, 17, -7, HC + 8, 21, 7, (x, y, z) => (
          (Math.abs(x) + y) % 3 === 0 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)
        ), 'foliage');

        // Tiered glowing shelf-fungus royal pauldrons fanning off both shoulders (`glaze` + `emissive_rune` gills!)
        for (const s of [-1, 1]) {
          const tiers = [
            { ox: 14.5, y: 51.0, z: 0.0, rx: 8.6, rz: 7.2, ry: 2.3 },
            { ox: 17.5, y: 46.5, z: -1.5, rx: 7.2, rz: 6.2, ry: 2.0 },
            { ox: 15.0, y: 42.5, z: 2.0, rx: 5.8, rz: 5.2, ry: 1.8 },
          ];
          for (const tr of tiers) {
            const cx = HC + s * tr.ox;
            // Solid stalk connector to torso shoulder
            rod([[HC + s * 8.5, tr.y - 0.5, tr.z, 2.2], [cx, tr.y, tr.z, 2.0]], pal.rootMid, 'timber');
            // Upper violet cap with pale cream wart spots
            ellipsoid(cx, tr.y + 1.0, tr.z, tr.rx, tr.ry, tr.rz, (x, y, z, nx, _ny, nz) => {
              const r = Math.hypot(nx, nz);
              if (y < tr.y + 0.1) return { color: pal.gillMid, mat: 'emissive_rune' };
              if (hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 91) > 0.84 && r < 0.85) {
                return pal.spotCream(x, y, z);
              }
              return r > 0.82 ? pal.capRim(x, y, z) : r > 0.45 ? pal.capMid(x, y, z) : pal.capDeep(x, y, z);
            }, 'glaze');
            // Vivid radial underside cyan gill ring (`emissive_rune`)
            ellipsoid(cx, tr.y - 0.7, tr.z, tr.rx * 0.88, 1.0, tr.rz * 0.88, (x, _y, z) => (
              (Math.abs(Math.round(x)) + Math.abs(Math.round(z))) % 2 === 0 ? pal.gillCore : pal.gillMid
            ), 'emissive_rune');
          }
        }
      });

      // 2. Head: stalk face + twin pale-aqua eyes + wide tiered violet-and-cream spore-cap crown + cyan gill-ring + mitre tines (3 draws)
      part('head', 'torso', [0, 56, 2], [-26, 50, -24], [26, 90, 26], 'timber', ({ ellipsoid, rod, point, placeSymmetricEyePair }) => {
        // Fibrous shadowed stalk-neck & face column (centered HC = -0.5, z = 1.5, thicker occipital support)
        for (let y = 50; y <= 67; y += 1) {
          const rx = y <= 55 ? 7.4 : y <= 63 ? 6.6 : 8.2;
          const rz = y <= 55 ? 6.4 : y <= 63 ? 5.2 : 6.8;
          ellipsoid(HC, y, 1.4, rx, 1.2, rz, (x, yy, z, nx, _ny, nz) => {
            if (yy >= 57 && yy <= 61 && nz > 0.4) return pal.rootDeep(x, yy, z);
            const fl = Math.sin(Math.atan2(nz, nx) * 6.0);
            return fl > 0.35 ? pal.stalkCream(x, yy, z) : pal.rootMid(x, yy, z);
          }, 'timber');
        }
        // Subtle pleated pale-lavender fungal collar ruff ringing lower neck (`glaze`, stays below eye line y <= 55)
        ellipsoid(HC, 54.0, 1.0, 9.6, 1.4, 8.2, (x, y, z, nx, _ny, nz) => (
          Math.sin(Math.atan2(nz, nx) * 14.0) > 0.25 ? pal.capRim(x, y, z) : pal.capMid(x, y, z)
        ), 'glaze');
        // Subtle gnarled nose/brow ridge above eyes (keeps front z <= 8 so eyes stay completely unobstructed!)
        ellipsoid(HC, 62.6, 5.2, 5.2, 1.4, 2.4, pal.rootMid, 'timber');
        // Chin tendrils hanging slightly off front-bottom of face
        for (const s of [-1, 1]) {
          rod([[HC + s * 3.0, 55.2, 6.2, 1.2], [HC + s * 3.6, 52.2, 6.8, 0.9]], pal.rootLight, 'timber');
        }

        // Twin blazing pale-aqua eyes (`emissive_rune`, 4x2x4, flush-to-proud at z = 6..9 under the cap rim!)
        placeSymmetricEyePair({
          xEven: 2,
          yEven: 58,
          zEven: 6,
          width: 4,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });

        // Broad tiered royal monarch spore-cap dome (tilted upward toward +Z so gills & eyes glow unmistakably!)
        const capCX = HC;
        const capCZ = -0.5;
        const capR = 21.6;
        for (let z = -22; z <= 21; z += 1) {
          for (let x = -22; x <= 21; x += 1) {
            const dx = x - capCX;
            const dz = z - capCZ;
            const ang = Math.atan2(dz, dx);
            const flute = 1.0 + 0.055 * Math.sin(ang * 12.0);
            const rNorm = Math.hypot(dx, dz) / (capR * flute);
            if (rNorm > 1.0) continue;

            // Tilt upward toward +Z (`+0.20 * dz`) so front rim hovers at y ~ 69 while back sweeps down to y ~ 60
            const rimY = 64.5 + dz * 0.20;
            const domeH = 12.2 * Math.pow(Math.max(0, 1 - rNorm * rNorm * 0.92), 0.72);
            const topY = Math.round(rimY + domeH);
            const botY = Math.round(rimY - 1.2 * Math.pow(rNorm, 1.4));

            // Glowing radial bioluminescent cyan underside gill-ring (`emissive_rune`)
            const gillSpoke = Math.sin(ang * 22.0);
            const gillRing = rNorm >= 0.28 && rNorm <= 0.95;
            if (gillRing) {
              const gCol = rNorm > 0.80
                ? pal.gillCore
                : gillSpoke > 0.15
                  ? pal.gillCore
                  : gillSpoke > -0.35
                    ? pal.gillMid
                    : pal.gillDeep;
              point(x, botY, z, gCol, 'emissive_rune');
              point(x, botY + 1, z, gillSpoke > 0 ? pal.gillMid : pal.gillDeep, 'emissive_rune');
            } else {
              point(x, botY, z, pal.stalkCream, 'timber');
              point(x, botY + 1, z, pal.rootMid, 'timber');
            }

            // Solid interior cap meat & royal violet-and-cream domed roof (`glaze`)
            const spotCell = hash3(Math.floor((x + 30) / 3.2), Math.floor(topY / 3.2), Math.floor((z + 30) / 3.2), 37);
            const isSpot = rNorm > 0.18 && rNorm < 0.92 && spotCell > 0.80;
            const topCol = isSpot
              ? pal.spotCream(x, topY, z)
              : rNorm > 0.86
                ? pal.capRim(x, topY, z)
                : rNorm > 0.56
                  ? pal.capLit(x, topY, z)
                  : rNorm > 0.25
                    ? pal.capMid(x, topY, z)
                    : pal.capDeep(x, topY, z);

            for (let y = botY + 2; y <= topY; y += 1) {
              const c = y >= topY - 1 ? topCol : (y === botY + 2 ? pal.capDeep : pal.capMid);
              point(x, y, z, c, 'glaze');
            }
          }
        }

        // Secondary upper royal crown-cap tier + glowing collar seam
        for (let z = -12; z <= 12; z += 1) {
          for (let x = -13; x <= 12; x += 1) {
            const dx = x - capCX;
            const dz = z - capCZ;
            const rNorm = Math.hypot(dx, dz) / 11.8;
            if (rNorm > 1.0) continue;
            const baseY = Math.round(74.5 + dz * 0.14);
            const topY = Math.round(baseY + 7.4 * Math.pow(Math.max(0, 1 - rNorm * rNorm), 0.72));
            if (rNorm >= 0.78) {
              point(x, baseY, z, pal.gillMid, 'emissive_rune');
            } else {
              point(x, baseY, z, pal.capDeep, 'glaze');
            }
            for (let y = baseY + 1; y <= topY; y += 1) {
              const col = y >= topY - 1
                ? (hash3(Math.floor(x / 2), y, Math.floor(z / 2), 53) > 0.85 ? pal.spotCream(x, y, z) : (rNorm > 0.75 ? pal.capRim(x, y, z) : pal.capLit(x, y, z)))
                : pal.capMid(x, y, z);
              point(x, y, z, col, 'glaze');
            }
          }
        }

        // Five soaring fungal sovereign crown spires / mitre tines with glowing cyan spore-buds
        const spires = [
          { ang: 0.0, rad: 8.5, h: 7.5 },
          { ang: Math.PI * 0.4, rad: 8.5, h: 6.8 },
          { ang: Math.PI * 0.8, rad: 8.5, h: 7.2 },
          { ang: Math.PI * 1.2, rad: 8.5, h: 7.2 },
          { ang: Math.PI * 1.6, rad: 8.5, h: 6.8 },
        ];
        for (const sp of spires) {
          const sx = capCX + Math.cos(sp.ang) * sp.rad;
          const sz = capCZ + Math.sin(sp.ang) * sp.rad;
          const baseY = 78.6 + sz * 0.14;
          const tipX = capCX + Math.cos(sp.ang) * (sp.rad + 2.2);
          const tipZ = capCZ + Math.sin(sp.ang) * (sp.rad + 2.2);
          rod(
            [
              [sx, baseY - 2.2, sz, 2.2],
              [sx + (tipX - sx) * 0.5, baseY + sp.h * 0.5, sz + (tipZ - sz) * 0.5, 1.45],
              [tipX, baseY + sp.h, tipZ, 0.95],
            ],
            (_x, _y, _z, t) => (t > 0.68 ? pal.capRim : t > 0.35 ? pal.capLit : pal.capDeep),
            'glaze',
          );
          ellipsoid(tipX, baseY + sp.h + 0.4, tipZ, 1.35, 1.65, 1.35, (_x, _y, _z, nx, ny) => (
            ny > 0.2 ? pal.gillCore : Math.abs(nx) < 0.5 ? pal.gillMid : pal.gillDeep
          ), 'emissive_rune');
        }
      });

      // 3. Left arm: colossal root-braided titan arm armored with shelf-fungus bracer (2 draws: timber, glaze)
      part('arm_L', 'torso', [-14, 48, 0], [-30, 14, -12], [-8, 56, 14], 'timber', ({ rod, ellipsoid }) => {
        rod(
          [
            [-13.5, 48.0, 0.0, 4.4, 4.4, 4.2],
            [-19.5, 38.0, 1.5, 3.8, 3.8, 3.6],
            [-21.5, 27.5, 5.0, 4.5, 4.2, 4.4],
            [-20.5, 19.5, 7.2, 4.0, 3.8, 3.9],
          ],
          (x, y, z, t) => (t > 0.45 && Math.sin(y * 0.6) > 0.2 ? pal.rootLight(x, y, z) : pal.rootMid(x, y, z)),
          'timber',
        );
        // Three gnarled curved root claws
        for (const [dx, dz] of [[-2.4, 2.2], [0, 3.0], [2.2, 2.0]]) {
          rod(
            [
              [-20.5 + dx, 19.5, 7.2, 1.5],
              [-20.5 + dx * 1.15, 15.8, 8.8 + dz, 1.1],
            ],
            pal.rootDeep,
            'timber',
          );
        }
        // Layered violet shelf-fungus forearm shield bracer
        ellipsoid(-24.2, 31.0, 3.5, 4.2, 2.2, 5.2, (x, y, z, nx, _ny, nz) => (
          Math.hypot(nx, nz) > 0.72 ? pal.capRim(x, y, z) : pal.capMid(x, y, z)
        ), 'glaze');
        ellipsoid(-23.2, 26.5, 4.5, 3.4, 1.8, 4.0, pal.capLit, 'glaze');
      });

      // 4. Right arm: gnarled root arm wielding a Living Spore-Crook Sovereign Scepter with glowing cyan lantern orb (3 draws)
      part('arm_R', 'torso', [14, 48, 0], [8, 6, -12], [32, 82, 24], 'timber', ({ rod, ellipsoid }) => {
        rod(
          [
            [13.5, 48.0, 0.0, 4.4, 4.4, 4.2],
            [19.5, 39.0, 2.5, 3.8, 3.8, 3.6],
            [21.0, 31.5, 8.5, 4.1, 3.9, 4.0],
          ],
          (x, y, z) => (y > 38 ? pal.rootMid(x, y, z) : pal.rootLight(x, y, z)),
          'timber',
        );
        // Gripping fist around scepter shaft
        ellipsoid(21.5, 31.0, 10.5, 3.5, 3.3, 3.5, pal.rootDeep, 'timber');

        // Towering crooked ancient root Sovereign Scepter (y = 8 .. 76)
        rod(
          [
            [22.0, 9.0, 11.0, 1.9],
            [22.0, 24.0, 10.8, 1.9],
            [21.5, 40.0, 10.8, 2.1],
            [22.5, 58.0, 12.2, 2.2],
            [25.5, 68.5, 14.0, 2.0],
            [27.5, 74.5, 15.8, 1.6],
            [23.0, 78.2, 16.5, 1.4],
            [18.8, 74.5, 16.0, 1.2],
          ],
          (_x, y, _z) => (Math.floor(y) % 5 === 0 ? pal.stalkCream : pal.rootMid),
          'timber',
        );
        // Fungal bell-collar hood perched around top of scepter cradling glowing cyan spore-orb
        ellipsoid(22.8, 73.2, 15.8, 5.0, 2.2, 4.6, (x, y, z, nx, _ny, nz) => (
          Math.hypot(nx, nz) > 0.72 ? pal.capRim(x, y, z) : pal.capLit(x, y, z)
        ), 'glaze');
        // Glowing pale-aqua spore-orb lantern hanging cleanly inside the crook
        rod([[22.8, 72.2, 15.8, 1.1], [22.8, 69.2, 15.8, 1.1]], pal.gillDeep, 'emissive_rune');
        ellipsoid(22.8, 67.6, 15.8, 3.1, 3.3, 3.1, (_x, _y, _z, nx, ny, nz) => (
          Math.hypot(nx, ny, nz) < 0.55 ? pal.gillCore : pal.gillMid
        ), 'emissive_rune');
      });

      // 5 & 6. Gnarled mossy buttress-root legs grounded solidly at y = 0..2 (1 draw each: timber painted with mossy olive root patina)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const lx0 = s < 0 ? -18 : 2;
        const lx1 = s < 0 ? -2 : 18;
        const px = s * 8;
        part(`leg_${side}`, 'torso', [px, 22, 0], [lx0, 0, -10], [lx1, 28, 14], 'timber', ({ rod, box }) => {
          rod(
            [
              [px, 25.0, 0.0, 4.8, 4.2, 4.8],
              [px + s * 1.0, 14.5, 0.6, 4.4, 4.0, 4.6],
              [px + s * 1.5, 5.0, 1.5, 5.0, 3.5, 5.2],
              [px + s * 1.5, 2.2, 1.8, 5.2, 2.2, 5.8],
            ],
            (x, y, z) => (
              y <= 6
                ? lerpHex(pal.footMossHex, pal.footRootHex, Math.max(0, (y - 1) / 5))
                : y % 4 === 0 ? pal.rootLight(x, y, z) : pal.rootMid(x, y, z)
            ),
            'timber',
          );
          // Broad 3-voxel-thick grounded root pad + 3 gnarled buttress toes at y = 0..2
          box(Math.round(px - 4), 0, -4, Math.round(px + 4), 2, 6, (x, y, z) => (
            y >= 2 ? pal.footMossHex : lerpHex(0x1f1924, pal.footMossHex, (z + 4) / 10)
          ), 'timber');
          for (const [dx, dz] of [[-3.2, 4.5], [0, 6.2], [3.2, 4.5]]) {
            rod(
              [
                [px + dx * 0.7, 2.0, 3.5, 1.7],
                [px + dx * 1.1, 1.0, 3.5 + dz, 1.3],
              ],
              (_x, y) => (y >= 1 ? pal.footMossHex : 0x261d2e),
              'timber',
            );
            box(Math.round(px + dx * 1.1 - 1), 0, Math.round(3.5 + dz - 1), Math.round(px + dx * 1.1 + 1), 1, Math.round(3.5 + dz + 1), pal.footMossHex, 'timber');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAbyssalBossEntry({
  id: ASSET_ID,
  name: '幽暗菌冕孢子君王',
  nameEn: 'Underdark Myconid Spore Sovereign',
  lore: '统御幽暗菌窟深层秘殿的古老真菌君主。双层紫靛王冕伞盖下泛起放射状青辉菌褶，盘根错节的古木躯干披挂洞苔与灵光孢心，右执弯根灵灯权杖，目光如冷青幽火穿透地底永夜。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['underdark_mycelium_cavern', 'deepwell_underdark_cavern'],
  tier: 5,
  rigCategory: 'biped',
  sizeTier: 'colossal_fungal_boss',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.986, y: 0, z: -0.748 }),
    max: Object.freeze({ x: 0.986, y: 3.026, z: 0.748 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'myconid_spore_sovereign_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.986, y: 0, z: -0.748 }),
        max: Object.freeze({ x: 0.986, y: 3.026, z: 0.748 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'delve_boss', 'underdark', 'myconid', 'fungal', 'biped', BIOME_ID],
  combatStats: {
    level: 14,
    maxHp: 640,
    ac: 18,
    speed: 9.0,
    abilities: { STR: 20, DEX: 10, CON: 22, INT: 16, WIS: 20, CHA: 18 },
    actions: ['spore_scepter_slam', 'mycelium_root_snare', 'toxic_gill_nova'],
    xpReward: 4800,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.56, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.30, y: 0.68, z: 0.54 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: BOSS_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261d2e', eyelidHex: '#433552' },
    mouth: { bone: 'head', lipHex: '#433552', backingHex: '#181121' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#6ff7ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'armor_relic' },
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'glaze', secondary: 'timber', fixed: 'emissive_rune' },
  buildVisual: buildMyconidSovereignVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
