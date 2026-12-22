/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_maul_bear_padhide.js
 * Session 5 Phase 5 (Wave P5F24 / Seat neon02) standalone Part R relic module:
 * `c11_mhb_prt_maul_bear_padhide` (`pack_c11_mh_ecosystem_mid_tier_beasts`).
 *
 * Mossback Maul-Bear Callused Padhide (重锤熊厚掌革):
 * - Sturdy timber hide-stretching rack grounded strictly flush at y = 0 (`matte_voxel`),
 *   built with twin sled feet, chamfered uprights, top/bottom crossbeams, forged-iron
 *   corner straps, bronze tension pegs, and a riveted bronze specimen nameplate on the
 *   lower beam (`metallic_forged`).
 * - Massive several-inches-thick callused forepaw padhide of the Mossback Maul-Bear
 *   suspended taut inside the rack via solid micro-voxel rawhide lacing cords tied
 *   through pierced perimeter eyelets (`g.clear()`).
 * - Sculpted multi-layer dark-umber & charcoal leather hide (`matte_voxel`) featuring
 *   a broad embossed central palm pad and four arched toe pads with deeply creased
 *   callus fissures (`g.clear()`), encrusted along the upper flanks and pad margins
 *   with dense multi-tone emerald and olive moss fibers.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_maul_bear_padhide';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.012;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 44;
const GRID_D = 32;

const CX = 27;
const CZ = 16;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '重锤熊厚掌革',
  nameEn: 'Mossback Maul-Bear Callused Padhide',
  category: 'relic',
  subCategory: 'monster_part_trophy',
  voxelSizeMeters: VOXEL_SIZE,
  sourceMonster: 'mossback_maul_bear',
  materialGrade: 'shock_absorbing_padhide',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'padhide_inspect',
      kind: 'inspect_trophy',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.68 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.76 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'padhide_specimen_clue',
      kind: 'clue',
      socket: 'padhide_inspect',
      at: Object.freeze([0, 0.27, 0.03]),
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
 * Draws a solid micro-voxel rawhide tension cord between two 3D points.
 */
function drawCord(g, p0, p1, painter) {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    setSafe(g, x, y, z, painter(x, y, z), 'cord_rawhide');
  }
}

/**
 * Builds the heavy timber hide-stretching rack strictly flush at y = 0, with
 * sled feet, braced uprights, top & bottom crossbeams, forged-bronze rivets &
 * corner straps, tension pegs, and a riveted bronze specimen nameplate.
 */
function buildStretchingRack(g, pal) {
  const leftX = 9;
  const rightX = 44;

  // 1. Twin heavy timber sled feet grounded strictly flush at y = 0..2
  for (const fx of [leftX, rightX]) {
    for (let y = 0; y <= 2; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let z = 6; z <= 26; z += 1) {
          // Chamfered sled foot tips at front and back
          if (y === 2 && (z <= 7 || z >= 25)) continue;
          if (Math.abs(dx) === 2 && (z <= 6 || z >= 26)) continue;
          const p = y === 0 ? pal.woodDark : (Math.abs(dx) === 2 ? pal.woodMid : pal.woodWarm);
          setSafe(g, fx + dx, y, z, p(fx + dx, y, z), 'timber_oak');
        }
      }
    }

    // Diagonal front & back knee braces supporting each upright
    for (let step = 0; step <= 6; step += 1) {
      const by = 2 + step;
      const bzFront = 22 - step;
      const bzBack = 10 + step;
      for (let dx = -1; dx <= 1; dx += 1) {
        setSafe(g, fx + dx, by, bzFront, pal.woodMid(fx + dx, by, bzFront), 'timber_oak');
        setSafe(g, fx + dx, by, bzBack, pal.woodMid(fx + dx, by, bzBack), 'timber_oak');
      }
    }

    // Upright timber posts (y = 2..41)
    for (let y = 2; y <= 41; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (y === 41 && Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const p = (dx === 0 && dz === 0) ? pal.woodWarm : pal.woodMid;
          setSafe(g, fx + dx, y, CZ + dz, p(fx + dx, y, CZ + dz), 'timber_oak');
        }
      }
    }
  }

  // 2. Bottom & top horizontal crossbeams (y = 5..7 and y = 38..40)
  for (const beamY of [5, 38]) {
    for (let x = leftX - 2; x <= rightX + 2; x += 1) {
      for (let dy = 0; dy <= 2; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const isEnd = x <= leftX - 1 || x >= rightX + 1;
          if (isEnd && (dy === 0 || dy === 2) && Math.abs(dz) === 1) continue;
          const p = dy === 1 ? pal.woodWarm : pal.woodDark;
          setSafe(g, x, beamY + dy, CZ + dz, p(x, beamY + dy, CZ + dz), 'timber_oak');
        }
      }
    }
  }

  // 3. Forged-iron corner straps & bronze rivets bolting the 4 rack joints
  const joints = [
    [leftX, 6],
    [rightX, 6],
    [leftX, 39],
    [rightX, 39],
  ];
  for (const [jx, jy] of joints) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const isCenter = dx === 0 && dy === 0;
        const p = isCenter ? pal.bronzeGold : pal.ironDark;
        setSafe(g, jx + dx, jy + dy, CZ + 2, p(jx + dx, jy + dy, CZ + 2), 'metallic_forged');
        setSafe(g, jx + dx, jy + dy, CZ - 2, p(jx + dx, jy + dy, CZ - 2), 'metallic_forged');
      }
    }
  }

  // Forged-bronze tension tie-off pegs along the inner faces of the uprights & crossbeams
  const sidePegYs = [13, 20, 27, 33];
  for (const py of sidePegYs) {
    setSafe(g, leftX + 2, py, CZ, pal.bronzeMid(leftX + 2, py, CZ), 'metallic_forged');
    setSafe(g, rightX - 2, py, CZ, pal.bronzeMid(rightX - 2, py, CZ), 'metallic_forged');
  }
  const topBotPegXs = [19, 27, 35];
  for (const px of topBotPegXs) {
    setSafe(g, px, 37, CZ, pal.bronzeMid(px, 37, CZ), 'metallic_forged');
    setSafe(g, px, 8, CZ, pal.bronzeMid(px, 8, CZ), 'metallic_forged');
  }

  // 4. Riveted forged-bronze tannery specimen nameplate on front of bottom crossbeam
  for (let x = 20; x <= 34; x += 1) {
    for (let y = 5; y <= 7; y += 1) {
      const isBorder = x === 20 || x === 34 || y === 5 || y === 7;
      const isRivet = (x === 21 || x === 33) && y === 6;
      const isGlyph = y === 6 && x >= 23 && x <= 31 && x % 2 === 1;
      const p = isRivet
        ? pal.bronzeGold
        : isBorder
          ? pal.bronzeAged
          : isGlyph
            ? pal.ironDark
            : pal.bronzeBright;
      setSafe(g, x, y, CZ + 2, p(x, y, CZ + 2), 'metallic_forged');
    }
  }

  // 5. Small curved forged-iron skiving blade resting on the right sled foot
  for (let z = 19; z <= 24; z += 1) {
    const p = z <= 20 ? pal.woodDark : pal.ironBright;
    const mat = z <= 20 ? 'timber_oak' : 'metallic_forged';
    setSafe(g, rightX - 1, 3, z, p(rightX - 1, 3, z), mat);
    if (z >= 21 && z <= 23) {
      setSafe(g, rightX, 3, z, pal.ironMid(rightX, 3, z), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the thick callused Mossback Maul-Bear forepaw padhide stretched
 * inside the timber frame, complete with embossed main palm pad, four arched
 * toe-pad calluses, deeply grooved callus fissures (`g.clear()`), dense
 * emerald/olive moss fibers, pierced lacing eyelets, and taut rawhide cords.
 */
function buildCallusedPadhide(g, pal) {
  // Four arched bear toe-pad centers (tx, ty, rx, ry)
  const toePads = [
    [CX - 8.5, 28.5, 3.1, 3.4],
    [CX - 3.0, 31.2, 3.2, 3.6],
    [CX + 3.0, 31.2, 3.2, 3.6],
    [CX + 8.5, 28.5, 3.1, 3.4],
  ];

  // 1. Thick organic bear-paw hide body (x = 13..41, y = 11..35, z = CZ - 1 .. CZ + 1)
  for (let x = 13; x <= 41; x += 1) {
    for (let y = 11; y <= 35; y += 1) {
      const dx = x - CX;
      const dy = y - 22.5;

      // Broad paw-shaped hide envelope: wide palm + four scalloped upper lobes
      const palmDist = Math.hypot(dx / 13.5, (y - 20.5) / 9.8);
      let minToeDist = 99;
      for (const [tx, ty, rx, ry] of toePads) {
        const td = Math.hypot((x - tx) / (rx + 2.2), (y - ty) / (ry + 2.2));
        if (td < minToeDist) minToeDist = td;
      }

      const scallopedWave = Math.sin(Math.atan2(dy, dx) * 9) * 0.05;
      const inHide = palmDist <= 1.0 + scallopedWave || minToeDist <= 1.02;
      if (!inHide) continue;

      const isOuterEdge = (palmDist > 0.86 && minToeDist > 0.84);
      const h = hash3(x, y, CZ);

      // Back dermis layer (z = CZ - 1): raw tanned reddish-tan suede underside
      const pBack = isOuterEdge ? pal.hideEdge : pal.hideUnderside;
      setSafe(g, x, y, CZ - 1, pBack(x, y, CZ - 1), 'hide_fur');

      // Thick shock-absorbing hide core (z = CZ)
      const pCore = h > 0.72 ? pal.hideDark : pal.hideBrown;
      setSafe(g, x, y, CZ, pCore(x, y, CZ), 'hide_fur');

      // Outer coarse furred leather surface (z = CZ + 1)
      let pFront = h > 0.75 ? pal.hideUmber : pal.hideDark;
      if (isOuterEdge) {
        pFront = h > 0.45 ? pal.mossDeep : pal.hideEdge;
      }
      setSafe(g, x, y, CZ + 1, pFront(x, y, CZ + 1), 'hide_fur');

      // 2. Dense emerald & olive moss fibers clinging along upper paw collar & edges
      const mossMask = (
        (y >= 24 && minToeDist > 0.62 && h > 0.36)
        || (isOuterEdge && h > 0.32)
        || (Math.abs(dx) >= 8 && y >= 15 && y <= 26 && h > 0.52)
      );
      if (mossMask) {
        const pMoss = h > 0.76 ? pal.mossBright : (h > 0.54 ? pal.mossEmerald : pal.mossOlive);
        setSafe(g, x, y, CZ + 2, pMoss(x, y, CZ + 2), 'foliage_moss');
        if (h > 0.84) {
          setSafe(g, x, y, CZ + 3, pal.mossLichen(x, y, CZ + 3), 'foliage_moss');
        }
      }

      // 3. Embossed giant main metacarpal palm callus pad (centered at CX, y = 18.5)
      const pmd = Math.hypot(dx / 8.8, (y - 18.2) / 5.4);
      const palmHeartIndent = y < 14.5 && Math.abs(dx) < 2.2;
      if (pmd <= 1.0 && !palmHeartIndent) {
        const padHeight = pmd <= 0.72 ? 3 : 2;
        for (let dz = 2; dz <= padHeight; dz += 1) {
          const pPad = dz === 3
            ? (h > 0.68 ? pal.callusHighlight : pal.callusCharcoal)
            : pal.callusDark;
          setSafe(g, x, y, CZ + dz, pPad(x, y, CZ + dz), 'leather_dark');
        }
      }

      // 4. Four arched embossed toe-pad calluses protruding at z = CZ + 2..3
      for (const [tx, ty, rx, ry] of toePads) {
        const td = Math.hypot((x - tx) / rx, (y - ty) / ry);
        if (td <= 1.0) {
          const padH = td <= 0.65 ? 3 : 2;
          for (let dz = 2; dz <= padH; dz += 1) {
            const pToe = dz === 3
              ? (h > 0.65 ? pal.callusHighlight : pal.callusCharcoal)
              : pal.callusDark;
            setSafe(g, x, y, CZ + dz, pToe(x, y, CZ + dz), 'leather_dark');
          }
        }
      }
    }
  }

  // 5. Carve rugged leathery callus fissure creases across the main palm pad via g.clear()
  for (let dx = -6; dx <= 6; dx += 1) {
    const fy = Math.round(18 + Math.sin(dx * 0.6) * 1.1);
    clearSafe(g, CX + dx, fy, CZ + 3);
  }
  for (let dy = -3; dy <= 3; dy += 1) {
    clearSafe(g, CX - 3, 18 + dy, CZ + 3);
    clearSafe(g, CX + 3, 18 + dy, CZ + 3);
  }

  // 6. Pierced perimeter lacing eyelets (`g.clear()`) & taut rawhide cords tying to rack pegs
  const cordLinks = [
    // Left side cords
    [[14, 15, CZ], [11, 13, CZ]],
    [[14, 21, CZ], [11, 20, CZ]],
    [[15, 27, CZ], [11, 27, CZ]],
    [[16, 31, CZ], [11, 33, CZ]],
    // Right side cords
    [[40, 15, CZ], [42, 13, CZ]],
    [[40, 21, CZ], [42, 20, CZ]],
    [[39, 27, CZ], [42, 27, CZ]],
    [[38, 31, CZ], [42, 33, CZ]],
    // Top & bottom cords
    [[20, 33, CZ], [19, 37, CZ]],
    [[27, 34, CZ], [27, 37, CZ]],
    [[34, 33, CZ], [35, 37, CZ]],
    [[20, 12, CZ], [19, 8, CZ]],
    [[27, 11, CZ], [27, 8, CZ]],
    [[34, 12, CZ], [35, 8, CZ]],
  ];

  for (const [hidePt, pegPt] of cordLinks) {
    const [hx, hy, hz] = hidePt;
    // Pierce clean lacing eyelet on front/back faces around cord anchor
    clearSafe(g, hx, hy, hz + 1);
    clearSafe(g, hx, hy, hz - 1);
    drawCord(g, hidePt, pegPt, pal.cordRawhide);
    // Bronze grommet rivet at each hide tie-in point
    setSafe(g, hx, hy, hz + 1, pal.bronzeAged(hx, hy, hz + 1), 'metallic_forged');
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
    woodDark: paint('timber', 0x2c1e15),
    woodMid: paint('timber', 0x452f20),
    woodWarm: paint('timber', 0x5c3f2a),

    ironDark: paint('metal', 0x353940),
    ironMid: paint('metal', 0x525862),
    ironBright: paint('metal', 0x7a828e),

    bronzeAged: paint('metal', 0x6e5328),
    bronzeMid: paint('metal', 0x987436),
    bronzeBright: paint('metal', 0xc29848),
    bronzeGold: paint('metal', 0xdfb85c),

    hideUnderside: paint('fur', 0x6e4b34),
    hideEdge: paint('fur', 0x4a3122),
    hideBrown: paint('fur', 0x3d281c),
    hideUmber: paint('fur', 0x4f3524),
    hideDark: paint('fur', 0x2b1d16),

    callusDark: paint('scale', 0x221d1c),
    callusCharcoal: paint('scale', 0x302a28),
    callusHighlight: paint('scale', 0x473f3b),

    mossDeep: paint('fur', 0x284724),
    mossOlive: paint('fur', 0x3d632c),
    mossEmerald: paint('fur', 0x4a7d34),
    mossBright: paint('fur', 0x689e44),
    mossLichen: paint('fur', 0x8eb860),

    cordRawhide: paint('timber', 0xa8865c),
  };

  buildStretchingRack(g, pal);
  buildCallusedPadhide(g, pal);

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
  min: Object.freeze({ x: -0.24, y: 0, z: -0.126 }),
  max: Object.freeze({ x: 0.24, y: 0.504, z: 0.126 }),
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
    tag: 'relic_trophy',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '重锤熊厚掌革',
  nameEn: 'Mossback Maul-Bear Callused Padhide',
  lore: '剥取自青苔重锤熊前掌的数寸厚角质皮革，以生皮绳张紧固定于带铜钉铭牌的绷皮木架之上；棕黑粗粝掌垫与四枚趾垫裂纹纵横，边缘覆满致密翠绿苔藓纤维，韧性极佳。',
  category: 'relic',
  domain: 'mh_ecosystem_mid_tier_beasts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'monster_part', 'padhide', 'maul_bear', 'moss_fiber', 'leather_material']),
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
    declaredPrimitives: 2,
    maxVertices: 45000,
    declaredVertices: 20000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['timber_oak', 'metallic_forged', 'cord_rawhide', 'foliage_moss', 'hide_fur', 'leather_dark']),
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
