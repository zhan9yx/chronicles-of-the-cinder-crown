/**
 * @file src/content/packs/relics_artifacts/p5r_ss_golden_kingdom_sunken_scepter.js
 * Session 5 Phase 5 (Wave P5F32 / Seat neon02) standalone Part R relic module:
 * `c2_relic_ss_golden_kingdom_sunken_scepter` (`pack_c2_relics_artifacts_curios`).
 *
 * Sunken Golden Kingdom First-King Wheat-Crest Scepter (沉没黄金乡先王麦穗权杖):
 * - Stepped molded white-limestone museum display plinth grounded strictly flush at
 *   y = 0 (`matte_voxel`), carved with horizontal molding grooves (`g.clear()`), inlaid
 *   with an imperial-purple velvet cushion pad, and paired on the front terrace with a
 *   hollowed royal pedigree parchment scroll (`g.clear()`) bearing a vermilion wax seal.
 * - Twin forged-gold display cradles and a front SS-rank gilded royal nameplate
 *   (`metallic_forged`) supporting the First King's ceremonial short scepter.
 * - Pure-gold ceremonial scepter (`metallic_forged`) featuring a stepped pommel,
 *   purple-velvet ringed grip, fluted shaft, and a stepped twin-winged wheat-sheaf
 *   finial with open filigree slots (`g.clear()`).
 * - Faceted translucent golden-amber morningstar (`translucent_crystal`) cradled inside
 *   the twin wheat-wings, illuminated from within by a radiant sun-amber core
 *   (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_ss_golden_kingdom_sunken_scepter';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 34;
const GRID_D = 34;

const CZ = 14;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '沉没黄金乡先王麦穗权杖',
  nameEn: 'Sunken Golden Kingdom Wheat-Crest Scepter',
  category: 'relic',
  subCategory: 'royal_regalia_relic',
  voxelSizeMeters: VOXEL_SIZE,
  guildRank: 'SS',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'golden_scepter_inspect',
      kind: 'inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.38 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.70 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sunken_scepter_regalia',
      kind: 'clue',
      socket: 'golden_scepter_inspect',
      at: Object.freeze([0.06, 0.17, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'royal_pedigree_scroll',
      kind: 'text',
      socket: 'golden_scepter_inspect',
      at: Object.freeze([-0.06, 0.05, 0.09]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

/**
 * Builds the stepped molded white-limestone museum display plinth strictly
 * flush at y = 0, inlaid with an imperial-purple velvet cushion pad, a front
 * terrace holding the royal pedigree scroll tube with vermilion wax seal, and
 * twin forged-gold scepter cradles plus a riveted SS-rank royal plaque.
 */
function buildWhiteLimestonePlinthAndScroll(g, pal) {
  // 1. Stepped white-limestone base plinth (y = 0..7)
  //    Lower terrace extends forward to z = 29 to cradle the royal pedigree scroll;
  //    upper velvet tier occupies z = 7..21.
  for (let y = 0; y <= 7; y += 1) {
    const xMin = y <= 1 ? 4 : (y <= 4 ? 6 : 8);
    const xMax = y <= 1 ? 62 : (y <= 4 ? 60 : 58);
    const zMin = y <= 1 ? 5 : (y <= 4 ? 6 : 8);
    const zMax = y <= 3 ? 29 : (y === 4 ? 27 : 21);

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 3) continue;
        const isEdge = x === xMin || x === xMax || z === zMin || z === zMax || corner === 3;
        const h = hash3(x, y, z);
        const p = y === 0
          ? pal.stoneShadow
          : isEdge
            ? pal.stoneBright
            : h > 0.78
              ? pal.stoneCream
              : pal.stoneWhite;
        setSafe(g, x, y, z, p(x, y, z), 'stone_ashlar');
      }
    }
  }

  // Horizontal decorative molding grooves on limestone plinth via g.clear()
  for (let x = 8; x <= 58; x += 1) {
    clearSafe(g, x, 2, 6);
    clearSafe(g, x, 2, 28);
    clearSafe(g, x, 5, 8);
    clearSafe(g, x, 5, 21);
  }
  for (let z = 8; z <= 27; z += 1) {
    clearSafe(g, 6, 2, z);
    clearSafe(g, 60, 2, z);
  }

  // 2. Imperial-purple velvet cushion pad inlaid into the upper limestone deck (y = 7..8)
  for (let x = 10; x <= 56; x += 1) {
    for (let z = 10; z <= 19; z += 1) {
      const corner = Math.min(x - 10, 56 - x) + Math.min(z - 10, 19 - z);
      if (corner < 2) continue;
      const h = hash3(x, 8, z);
      const pVel = h > 0.68 ? pal.purpleBright : (h < 0.25 ? pal.purpleDeep : pal.purpleRoyal);
      setSafe(g, x, 7, z, pal.purpleDeep(x, 7, z), 'cloth_velvet');
      if (x >= 11 && x <= 55 && z >= 11 && z <= 18) {
        setSafe(g, x, 8, z, pVel(x, 8, z), 'cloth_velvet');
      }
    }
  }

  // Gold-braid trim border framing the imperial-purple velvet pad
  for (let x = 10; x <= 56; x += 1) {
    setSafe(g, x, 7, 9, pal.goldMid(x, 7, 9), 'metallic_forged');
    setSafe(g, x, 7, 20, pal.goldMid(x, 7, 20), 'metallic_forged');
  }

  // 3. Royal Pedigree Scroll Tube resting on front-left limestone terrace (x = 13..37, z = 23..27, y = 4..8)
  const scZ = 25;
  for (let x = 14; x <= 36; x += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r > 2.25) continue;
        const y = 6 + dy;
        const z = scZ + dz;

        if (r < 0.9 && (x <= 15 || x >= 35)) {
          // Hollow rolled scroll tube openings at both ends via g.clear()
          clearSafe(g, x, y, z);
          continue;
        }
        // Gold-bronze protective scroll end-collars at x = 14 and x = 36
        if (x === 14 || x === 36) {
          setSafe(g, x, y, z, pal.goldBright(x, y, z), 'metallic_forged');
        } else if (x === 25) {
          // Crimson royal ribbon band wrapping the center of the pedigree scroll
          setSafe(g, x, y, z, pal.waxDeep(x, y, z), 'wax_seal');
        } else {
          const pScroll = dy > 0 ? pal.parchmentLight : pal.parchmentAged;
          setSafe(g, x, y, z, pScroll(x, y, z), 'parchment_aged');
        }
      }
    }
  }

  // Plump vermilion royal wax crest seal (`朱红火漆`) stamped onto the front-top of the scroll
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      const isCenter = dx === 0 && dy === 0;
      const pWax = isCenter ? pal.waxBright : pal.waxVermilion;
      setSafe(g, 25 + dx, 7 + dy, scZ + 2, pWax(25 + dx, 7 + dy, scZ + 2), 'wax_seal');
    }
  }
  setSafe(g, 25, 7, scZ + 3, pal.waxBright(25, 7, scZ + 3), 'wax_seal');

  // 4. Front riveted pure-gold SS-rank royal plaque (x = 42..56, y = 1..4, z = 28..29)
  for (let x = 42; x <= 56; x += 1) {
    for (let y = 1; y <= 4; y += 1) {
      const isBorder = x === 42 || x === 56 || y === 1 || y === 4;
      const isRivet = (x === 43 || x === 55) && (y === 2 || y === 3);
      const isGlyph = (y === 2 || y === 3) && x >= 45 && x <= 53 && (x + y) % 2 === 0;
      const p = isRivet
        ? pal.goldHighlight
        : isBorder
          ? pal.goldAged
          : isGlyph
            ? pal.stoneShadow
            : pal.goldBright;
      const mat = isGlyph ? 'stone_ashlar' : 'metallic_forged';
      setSafe(g, x, y, 29, p(x, y, 29), mat);
    }
  }

  // 5. Twin forged-gold scepter display cradle stands rising from the velvet pad (x = 18 and x = 38)
  const cradles = [
    [18, 15],
    [38, 17],
  ];
  for (const [cx, topY] of cradles) {
    // Flared gold cradle foot
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        setSafe(g, cx + dx, 8, CZ + dz, pal.goldAged(cx + dx, 8, CZ + dz), 'metallic_forged');
      }
    }
    // Slender fluted pedestal stem
    for (let y = 9; y <= topY - 2; y += 1) {
      setSafe(g, cx, y, CZ, pal.goldBright(cx, y, CZ), 'metallic_forged');
      setSafe(g, cx, y, CZ - 1, pal.goldMid(cx, y, CZ - 1), 'metallic_forged');
      setSafe(g, cx, y, CZ + 1, pal.goldMid(cx, y, CZ + 1), 'metallic_forged');
    }
    // U-shaped gold saddle fork cradling the scepter shaft
    for (let dz = -2; dz <= 2; dz += 1) {
      const forkY = Math.abs(dz) === 2 ? topY : topY - 1;
      setSafe(g, cx, forkY, CZ + dz, pal.goldHighlight(cx, forkY, CZ + dz), 'metallic_forged');
      if (Math.abs(dz) === 2) {
        setSafe(g, cx, topY + 1, CZ + dz, pal.goldBright(cx, topY + 1, CZ + dz), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the Sunken Golden Kingdom First King's ceremonial short scepter:
 * - Stepped pure-gold pommel, fluted shaft with imperial-purple velvet grip
 *   and golden collar rings (`metallic_forged` + `matte_voxel`).
 * - Grand stepped pure-gold twin-winged wheat-crest finial (`metallic_forged`)
 *   with open filigree slots (`g.clear()`).
 * - Faceted translucent amber morningstar (`translucent_crystal`) illuminated
 *   by a radiant sun-amber core (`emissive_glow`).
 */
function buildGoldenWheatScepter(g, pal) {
  // Shaft centerline rises gently from y = 16 at left pommel (x = 9) to y = 20 at finial center (x = 49)
  function shaftY(x) {
    return 16 + ((x - 9) / 40) * 4.0;
  }

  // 1. Stepped octagonal pure-gold pommel at left end (x = 9..13)
  for (let x = 9; x <= 13; x += 1) {
    const cy = Math.round(shaftY(x));
    const rPom = x === 9 ? 1.2 : (x === 11 ? 2.4 : 1.9);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dy, dz) > rPom) continue;
        const p = x === 11 ? pal.goldHighlight : pal.goldBright;
        setSafe(g, x, cy + dy, CZ + dz, p(x, cy + dy, CZ + dz), 'metallic_forged');
      }
    }
  }

  // 2. Fluted pure-gold shaft & imperial-purple velvet royal grip (x = 14..39)
  for (let x = 14; x <= 39; x += 1) {
    const cy = Math.round(shaftY(x));
    const isRing = x === 15 || x === 20 || x === 25 || x === 30 || x === 35 || x === 39;
    const isGrip = x >= 21 && x <= 29 && !isRing;
    const rShaft = isRing ? 1.9 : 1.45;

    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r > rShaft) continue;
        const y = cy + dy;
        const z = CZ + dz;
        if (isGrip) {
          const pGrip = (x + dy + dz) % 2 === 0 ? pal.purpleBright : pal.purpleRoyal;
          setSafe(g, x, y, z, pGrip(x, y, z), 'cloth_velvet');
        } else {
          const pGold = isRing
            ? pal.goldHighlight
            : dy > 0
              ? pal.goldBright
              : pal.goldMid;
          setSafe(g, x, y, z, pGold(x, y, z), 'metallic_forged');
        }
      }
    }
  }

  // 3. Stepped Pure-Gold Twin-Winged Wheat-Crest Finial (x = 40..59, centered around (49, 21, CZ))
  const starX = 49;
  const starY = 21;

  // Flared stepped golden chalice neck transitioning into the winged finial (x = 40..43)
  for (let x = 40; x <= 43; x += 1) {
    const spread = 1.8 + (x - 40) * 1.1;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dy) > spread || Math.abs(dz) > 1.5) continue;
        const p = Math.abs(dy) >= spread - 1 ? pal.goldHighlight : pal.goldBright;
        setSafe(g, x, starY + dy, CZ + dz, p(x, starY + dy, CZ + dz), 'metallic_forged');
      }
    }
  }

  // Twin symmetrical stepped pure-gold wheat-ear wings arching above & below the amber morningstar
  for (const wyDir of [-1, 1]) {
    for (let step = 0; step <= 13; step += 1) {
      const t = step / 13;
      const wx = Math.round(42 + step * 1.2);
      // Graceful arched wing sweep framing the morningstar
      const archOffset = 4.6 + Math.sin(t * Math.PI * 0.88) * 5.6;
      const wy = Math.round(starY + wyDir * archOffset);

      // Stepped wing thickness & sculpted wheat-kernel chevron serrations
      const isKernelNotch = step % 3 === 1;
      const featherThick = isKernelNotch ? 1 : 2;
      for (let d = 0; d <= featherThick; d += 1) {
        const y = wy + wyDir * d;
        const pWing = d === featherThick
          ? pal.goldHighlight
          : step % 2 === 0
            ? pal.goldBright
            : pal.goldMid;
        setSafe(g, wx, y, CZ, pWing(wx, y, CZ), 'metallic_forged');
        setSafe(g, wx, y, CZ - 1, pal.goldMid(wx, y, CZ - 1), 'metallic_forged');
        setSafe(g, wx, y, CZ + 1, pal.goldMid(wx, y, CZ + 1), 'metallic_forged');
      }

      // Secondary inner golden wheat-ear fronds curling around the morningstar
      if (step >= 2 && step <= 10 && step % 2 === 0) {
        const innerY = Math.round(starY + wyDir * (archOffset - 2.1));
        setSafe(g, wx, innerY, CZ, pal.goldHighlight(wx, innerY, CZ), 'metallic_forged');
      }
    }
  }

  // Open filigree separation between the chalice neck and morningstar via g.clear()
  for (let y = starY - 2; y <= starY + 2; y += 1) {
    clearSafe(g, 44, y, CZ);
  }

  // Pointed golden wheat-ear crown spearhead tipping the far-right end (x = 55..60)
  for (let x = 55; x <= 60; x += 1) {
    const hw = Math.max(0, Math.round((60 - x) * 0.45));
    for (let dy = -hw; dy <= hw; dy += 1) {
      const pTip = dy === 0 ? pal.goldHighlight : pal.goldBright;
      setSafe(g, x, starY + dy, CZ, pTip(x, starY + dy, CZ), 'metallic_forged');
      if (hw >= 1 && dy === 0) {
        setSafe(g, x, starY, CZ - 1, pal.goldMid(x, starY, CZ - 1), 'metallic_forged');
        setSafe(g, x, starY, CZ + 1, pal.goldMid(x, starY, CZ + 1), 'metallic_forged');
      }
    }
  }

  // Four slender golden prongs reaching inward from the wings to cradle the amber morningstar
  const prongs = [
    [starX - 4, starY, CZ],
    [starX + 4, starY, CZ],
    [starX, starY - 4, CZ],
    [starX, starY + 4, CZ],
  ];
  for (const [px, py, pz] of prongs) {
    setSafe(g, px, py, pz, pal.goldHighlight(px, py, pz), 'metallic_forged');
  }

  // 4. Faceted Translucent Golden-Amber Morningstar (`translucent_crystal`) & Radiant Core (`emissive_glow`)
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        // Sharp octahedral-star distance for morningstar facets
        const dMan = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
        const onStarRay = (
          (dx === 0 && dy === 0 && Math.abs(dz) <= 4)
          || (dx === 0 && dz === 0 && Math.abs(dy) <= 4)
          || (dy === 0 && dz === 0 && Math.abs(dx) <= 4)
          || (Math.abs(dx) === Math.abs(dy) && dz === 0 && Math.abs(dx) <= 3)
        );
        if (dMan > 4.4 && !onStarRay) continue;

        const x = starX + dx;
        const y = starY + dy;
        const z = CZ + dz;

        if (dMan <= 2.2) {
          // Incandescent amber morningstar core (`emissive_glow`)
          const pCore = dMan <= 1.1 ? pal.starWhiteGold : pal.starAmberGlow;
          setSafe(g, x, y, z, pCore(x, y, z), 'emissive_glow');
        } else {
          // Translucent faceted honey-amber outer star shell (`translucent_crystal`)
          const pShell = onStarRay ? pal.amberSun : pal.amberGold;
          setSafe(g, x, y, z, pShell(x, y, z), 'translucent_crystal');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stoneShadow: paint('plaster', 0x9c988e),
    stoneWhite: paint('plaster', 0xd6d2c8),
    stoneCream: paint('plaster', 0xe5dfd2),
    stoneBright: paint('plaster', 0xf2eee4),

    purpleDeep: paint('silk', 0x2a0c3d),
    purpleRoyal: paint('silk', 0x4b186b),
    purpleBright: paint('silk', 0x6c2896),

    parchmentAged: paint('plaster', 0xc9b48a),
    parchmentLight: paint('plaster', 0xebdcb8),

    waxDeep: paint('plaster', 0x7d1414),
    waxVermilion: paint('plaster', 0xc4201c),
    waxBright: paint('plaster', 0xe83b2e),

    goldAged: paint('metal', 0x8f661c),
    goldMid: paint('metal', 0xc4922c),
    goldBright: paint('metal', 0xebb842),
    goldHighlight: paint('metal', 0xffe074),

    amberGold: paint('glaze', 0xe6881c),
    amberSun: paint('glaze', 0xffc244),

    starAmberGlow: paint('glaze', 0xffaa24),
    starWhiteGold: paint('glaze', 0xfff0a8),
  };

  buildWhiteLimestonePlinthAndScroll(g, pal);
  buildGoldenWheatScepter(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.236, y: 0, z: -0.1 }),
  max: Object.freeze({ x: 0.236, y: 0.264, z: 0.1 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'relic_regalia',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '沉没黄金乡先王麦穗权杖',
  nameEn: 'Sunken Golden Kingdom Wheat-Crest Scepter',
  lore: '奉安于白灰岩阶梯线脚陈列台座与帝王紫天鹅绒垫上的黄金乡初代先王礼仪短杖，前阶附朱红火漆王室谱系卷轴筒，纯金杖首以阶梯双翼麦穗环抱熠熠生辉的琥珀晨星。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'royal_scepter', 'golden_kingdom', 'amber_morningstar', 'wheat_crest', 'ss_rank']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'cloth_velvet', 'wax_seal', 'parchment_aged', 'translucent_crystal', 'emissive_glow', 'stone_ashlar']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
