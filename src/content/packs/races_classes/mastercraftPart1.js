/**
 * @file src/content/packs/races_classes/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Upgrade — Wave 03 Carbon-02
 * `pack_c2_races_classes_builds` Part 1/2 (14 entries):
 *   A. 12 Class Signature Relic & Emblem Display Shrines (`small_props_culinary_relics`, `vs = 0.007m`)
 *   B. 2 Articulated Biped Human Race Sculpts (`creatures_fauna_and_pets`, `archetype: 'biped'`, `vs = 0.018m`, 16 bones)
 *
 * Strict hygiene:
 * - Zero top-level voxel/Three allocation, zero smooth Three.js primitives
 * - Zero Unicode emoji, zero spaced middle-dot separators, zero external IP terms
 */

import {
  grid,
  paint,
  strand,
  lathe,
  relief,
  finish,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { RACE_EYE_PROFILES } from './raceSpecs.js';
import {
  buildRaceEyeSockets,
  sculptOptionBEyeFront,
} from './voxelSculptEngine.js';

export const VS_SHRINE = 0.007; // 7.0mm <= 0.008m small_props_culinary_relics ceiling
export const VS_BIPED = 0.018;  // 18.0mm <= 0.025m creatures_fauna_and_pets ceiling (~1.76m-1.80m stature)

// Strictly <= 3 material keys on small_props_culinary_relics (maxDrawCalls <= 3)
const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_rune';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_FUR = 'fur';
const MAT_FEATHER = 'feather';
const MAT_SCALE = 'scale';
const MAT_PLASTER = 'plaster';
const MAT_GLAZE = 'glaze';
const MAT_FOLIAGE = 'foliage';
const MAT_GLASS = 'glass';

/* ============================================================================
 * Connectivity & Multi-Material Surface Shaders
 * ========================================================================== */

const P = Object.freeze({
  // Stones & Metals
  whiteMarble: paint('ashlar', 0xdcd7cc),
  slateStone: paint('ashlar', 0x525b68),
  darkBasalt: paint('ashlar', 0x35373e),
  mossStone: paint('ashlar', 0x5e6958),
  bluestone: paint('ashlar', 0x62707a),
  eldritchSlate: paint('ashlar', 0x2e283b),
  limestone: paint('ashlar', 0xcfc4ae),
  steel: paint('metal', 0xc2cbd6),
  darkIron: paint('metal', 0x3a3f4a),
  frostSteel: paint('metal', 0x9ec8e0),
  gold: paint('metal', 0xdfa73c),
  bronze: paint('metal', 0xb6813c),
  copper: paint('metal', 0xb9683e),
  silver: paint('metal', 0xd7dfe8),

  // Woods, Bone, Parchment & Cloths
  walnut: paint('timber', 0x523421),
  pearwood: paint('timber', 0x9c552b),
  spruce: paint('endgrain', 0xdfb883),
  yewWood: paint('timber', 0x764726),
  ironwood: paint('timber', 0x3d291d),
  ivoryBone: paint('endgrain', 0xe9dec4),
  parchment: paint('plaster', 0xefe3c6),
  leather: paint('fur', 0x664329),
  darkLeather: paint('fur', 0x3b271a),
  linen: paint('silk', 0xe6dfd2),
  royalBlue: paint('silk', 0x1f3f8f),
  crimsonVelvet: paint('silk', 0x8d232d),
  shadowIndigo: paint('silk', 0x25223d),
  forestGreen: paint('silk', 0x335d2d),
  astralIndigo: paint('silk', 0x2b2d6e),
  abyssViolet: paint('silk', 0x53247a),
  monkTeal: paint('silk', 0x1c6963),
  steppeOchre: paint('silk', 0xa64629),
  steppeSand: paint('silk', 0xd8ad72),
  wolfFur: paint('fur', 0x877c6e),
  creamFur: paint('fur', 0xd9ceba),
  whiteFeather: paint('feather', 0xf0f4f8),
  dragonScale: paint('scale', 0x2c2429),
  mossFoliage: paint('thatch', 0x4b743c),

  //Glowing Gems & Magic Accents
  sunGlow: paint('glaze', 0xffcf56),
  frostGlow: paint('glaze', 0x6be4ff),
  venomGlow: paint('glaze', 0x4ade80),
  sporeGlow: paint('glaze', 0x3ee8b5),
  astralGlow: paint('glaze', 0x56ccf2),
  cinderGlow: paint('glaze', 0xff6b24),
  pactGlow: paint('glaze', 0xc066ff),
  rubyGem: paint('metal', 0xb81d3a),
  turquoise: paint('glaze', 0x32c5b8),

  // Human Skin & Hair Shaders
  fairSkin: paint('plaster', 0xe0b18c),
  fairSkinRosy: paint('plaster', 0xd19874),
  steppeSkin: paint('plaster', 0xc89065),
  steppeSkinShade: paint('plaster', 0xb57b52),
  chestnutHair: paint('fur', 0x4e3422),
  ebonyHair: paint('fur', 0x221c19),
  charcoalCloth: paint('silk', 0x364152),
  earthCloth: paint('silk', 0x593e2e),
});

function pruneToMainComponent(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let start = sy * S + sz * X + sx;
  if (!cells[start]) {
    start = -1;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i]) {
        start = i;
        break;
      }
    }
    if (start < 0) return;
  }
  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / S) | 0;
    const rem = cur - y * S;
    const z = (rem / X) | 0;
    const x = rem - z * X;
    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < Y) {
      const n = cur + S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) cells[i] = 0;
  }
}

function reliefWithMat(g, x, y, z, w, h, color, mat) {
  for (let i = 0; i < 2; i += 1) {
    strand(
      g,
      [
        [x + i, y + i, z + i],
        [x + w - i, y + i, z + i],
        [x + w - i, y + h - i, z + i],
        [x + i, y + h - i, z + i],
        [x + i, y + i, z + i],
      ],
      color,
      0,
      mat
    );
  }
}

/**
 * Stamps a chamfered multi-tier guild armory reliquary plinth with corner metal mounts,
 * top velvet cushion, and front heraldic relief plaque.
 */
function stampReliquaryPedestal(g, cx, cz, rx, rz, stonePaint, trimPaint, clothPaint, baseMat = MAT_ASHLAR, clothMat = MAT_SILK) {
  for (let tier = 0; tier < 3; tier += 1) {
    const tx = rx - tier * 3;
    const tz = rz - tier * 3;
    const y0 = tier * 4;
    const y1 = y0 + 3;
    for (let dz = -tz; dz <= tz; dz += 1) {
      for (let dx = -tx; dx <= tx; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > tx + tz - 6) continue;
        const isTrim = tier === 1 && (Math.abs(dx) >= tx - 1 || Math.abs(dz) >= tz - 1);
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, isTrim ? trimPaint : stonePaint, isTrim ? MAT_METAL : baseMat);
      }
    }
  }
  // Top velvet display cushion (`y = 12..13`)
  g.box(cx - rx + 8, 12, cz - rz + 8, cx + rx - 8, 13, cz + rz - 8, clothPaint, clothMat);
  // Corner chased metal claw-feet & front relief nameplate
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * (rx - 4) - 1, 0, cz + sz * (rz - 4) - 1, cx + sx * (rx - 4) + 1, 11, cz + sz * (rz - 4) + 1, trimPaint, MAT_METAL);
    }
  }
  g.box(cx - 12, 3, cz + rz - 2, cx + 12, 9, cz + rz, trimPaint, MAT_METAL);
  reliefWithMat(g, cx - 13, 2, cz + rz, 26, 8, trimPaint, MAT_METAL);
}

/* ============================================================================
 * Part A: 12 Class Emblem & Signature Armament Display Shrines (`vs = 0.007m`)
 * ========================================================================== */

// 1. Bastion Paladin (`c2_rc_class_bastion_paladin`)
function buildShrineBastionPaladin(id, ctx) {
  const g = grid(96, 146, 76, VS_SHRINE);
  const cx = 48, cz = 38;
  stampReliquaryPedestal(g, cx, cz, 38, 28, P.whiteMarble, P.gold, P.royalBlue);

  // Rear velvet-draped shield & warhammer cradle stand
  g.box(cx - 16, 14, cz - 10, cx + 18, 42, cz - 6, P.walnut, MAT_TIMBER);
  g.box(cx - 16, 14, cz - 6, cx - 4, 38, cz, P.walnut, MAT_TIMBER);

  // Left-Center Curved Sunburst Heater/Kite Heavy Shield (`x = cx - 10`, `y = 14..102`)
  const sx = cx - 10;
  for (let y = 14; y <= 102; y += 1) {
    const t = (y - 14) / 88;
    const hw = t < 0.45 ? Math.round(5 + (t / 0.45) * 17) : Math.round(22 - (t - 0.45) * 3);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const curveZ = cz + 2 - Math.round((dx * dx) / 95);
      const isRim = Math.abs(dx) >= hw - 2 || y <= 18 || y >= 99;
      g.box(sx + dx, y, curveZ - 2, sx + dx, y, curveZ, isRim ? P.gold : P.royalBlue, isRim ? MAT_METAL : MAT_GLAZE);
    }
  }
  // Raised golden sunburst boss & 8 radiant sun-rays on shield face
  g.ellipsoid(sx, 64, cz + 3, 6, 6, 2.5, P.gold, MAT_METAL);
  g.ellipsoid(sx, 64, cz + 5, 3.2, 3.2, 1.5, P.sunGlow, MAT_GLOW);
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const len = k % 2 === 0 ? 15 : 11;
    strand(
      g,
      [
        [sx + Math.cos(ang) * 5, 64 + Math.sin(ang) * 5, cz + 3],
        [sx + Math.cos(ang) * len, 64 + Math.sin(ang) * len, cz + 2],
      ],
      P.gold,
      1,
      MAT_METAL
    );
  }

  // Right-Rear Two-Handed Sanctified Warhammer (`x = cx + 18`, `y = 14..136`)
  const hx = cx + 18, hz = cz - 2;
  lathe(g, hx, hz, [[14, 3.5], [18, 2.2], [44, 2.4], [113, 2.4]], P.leather, MAT_FUR);
  for (const ry of [18, 30, 42, 74, 102]) {
    lathe(g, hx, hz, [[ry, 2.8], [ry + 2, 2.8]], P.gold, MAT_METAL);
  }
  // Winged Warhammer striking head, golden sun cross & back armor-piercing spike (`y = 108..126`)
  g.box(hx - 14, 110, hz - 5, hx + 4, 124, hz + 5, P.steel, MAT_METAL);
  g.box(hx - 16, 109, hz - 6, hx - 13, 125, hz + 6, P.gold, MAT_METAL);
  strand(g, [[hx + 4, 117, hz], [hx + 16, 114, hz]], P.steel, 2, MAT_METAL);
  lathe(g, hx, hz, [[124, 3.2], [131, 1.8], [136, 0.8]], P.gold, MAT_METAL);
  g.ellipsoid(hx, 117, hz + 6, 3, 3, 1.2, P.sunGlow, MAT_GLOW);

  // Front-Right Angled Gilded Oath Scripture Tome (`烫金誓约圣典`) + trailing bookmark ribbon
  const bx = cx + 12, bz = cz + 14;
  g.box(bx - 13, 14, bz - 8, bx + 13, 18, bz + 8, P.crimsonVelvet, MAT_SILK);
  for (let p = 0; p <= 11; p += 1) {
    const py = 18 + Math.floor(p * 0.45);
    g.box(bx - 12 + p, py, bz - 7, bx - 11 + p, py + 2, bz + 7, P.parchment, MAT_FABRIC);
    g.box(bx + 11 - p, py, bz - 7, bx + 12 - p, py + 2, bz + 7, P.parchment, MAT_FABRIC);
  }
  // Illuminated gold scripture lines & ribbon
  for (const lz of [bz - 4, bz, bz + 4]) {
    strand(g, [[bx - 9, 22, lz], [bx - 3, 24, lz]], P.gold, 0, MAT_METAL);
    strand(g, [[bx + 3, 24, lz], [bx + 9, 22, lz]], P.royalBlue, 0, MAT_FABRIC);
  }
  strand(g, [[bx, 18, bz + 7], [bx + 2, 13, bz + 12], [bx + 5, 10, bz + 14]], P.gold, 1, MAT_METAL);

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 2. Frostspine Barbarian (`c2_rc_class_frost_barbarian`)
function buildShrineFrostBarbarian(id, ctx) {
  const g = grid(104, 154, 80, VS_SHRINE);
  const cx = 52, cz = 40;

  // Craggy Frost-Granite Boulder Base (`y = 0..20`) bound with rawhide & glowing frost cracks
  for (let y = 0; y <= 19; y += 1) {
    const rx = Math.round(42 - y * 0.65);
    const rz = Math.round(30 - y * 0.45);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const crag = Math.sin(dx * 0.22 + y * 0.15) * 3 + Math.cos(dz * 0.25) * 2.5;
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1 + crag * 0.025) {
          const isFur = y > 15 && Math.abs(dx) < 22;
          g.set(cx + dx, y, cz + dz, isFur ? P.wolfFur(cx + dx, y, cz + dz) : P.slateStone(cx + dx, y, cz + dz), isFur ? MAT_FUR : MAT_STONE);
        }
      }
    }
  }
  strand(g, [[cx - 18, 12, cz + 25], [cx - 4, 16, cz + 24], [cx + 12, 9, cz + 26]], P.frostGlow, 1, MAT_GLOW);

  // Towering Frost-Iron Twin-Bit Greataxe planted into stone cleft (`y = 14..146`)
  lathe(g, cx, cz - 2, [[14, 3.2], [58, 2.8], [116, 3.0], [138, 3.6], [146, 1.2]], P.ironwood, MAT_TIMBER);
  for (let hy = 24; hy <= 86; hy += 7) {
    lathe(g, cx, cz - 2, [[hy, 3.3], [hy + 2, 3.3]], P.leather, MAT_FUR);
  }
  // Sweeping twin crescent frost-iron axe blades (`y = 88..136`)
  for (const s of [-1, 1]) {
    for (let dy = -24; dy <= 24; dy += 1) {
      const y = 112 + dy;
      const outer = Math.round(14 + (dy * dy) * 0.026);
      const inner = Math.max(2, Math.round(5 - Math.abs(dy) * 0.12));
      for (let u = inner; u <= outer; u += 1) {
        const isEdge = u >= outer - 3;
        const thick = isEdge ? 0 : 1;
        g.box(cx + s * u, y, cz - 2 - thick, cx + s * u, y, cz - 2 + thick, isEdge ? P.silver : P.frostSteel, MAT_METAL);
      }
    }
    // Glowing frost-totem rune inlaid on each axe cheek
    strand(g, [[cx + s * 13, 105, cz], [cx + s * 16, 112, cz], [cx + s * 13, 119, cz]], P.frostGlow, 0, MAT_GLOW);
  }
  g.box(cx - 5, 106, cz - 5, cx + 5, 118, cz + 1, P.bronze, MAT_METAL);

  // Front-Left Behemoth Skull Pauldron with Swept Ivory Tusks & Wolf-Fur Harness (`x = cx - 20, z = cz + 10`)
  const kx = cx - 19, kz = cz + 10;
  g.ellipsoid(kx, 23, kz, 12, 7, 10, P.wolfFur, MAT_FUR);
  g.ellipsoid(kx, 29, kz, 10, 8, 9, P.ivoryBone, MAT_PLASTER);
  g.ellipsoid(kx, 26, kz + 8, 6, 5, 6, P.ivoryBone, MAT_PLASTER);
  // Hollow dark eye sockets & nasal cavity
  g.clearBox(kx - 6, 27, kz + 6, kx - 3, 30, kz + 11);
  g.clearBox(kx + 3, 27, kz + 6, kx + 6, 30, kz + 11);
  // Sweeping curved ivory horns/tusks
  strand(g, [[kx - 8, 31, kz + 2], [kx - 17, 37, kz + 6], [kx - 21, 46, kz + 12]], P.ivoryBone, 2.2, MAT_PLASTER);
  strand(g, [[kx + 8, 31, kz + 2], [kx + 14, 37, kz + 6], [kx + 16, 45, kz + 11]], P.ivoryBone, 2.0, MAT_PLASTER);

  // Front-Right Curved Wolf-Fang War Horn banded in Bronze (`x = cx + 18, z = cz + 11`)
  for (let t = 0; t <= 24; t += 1) {
    const ang = (t / 24) * 1.65;
    const hx = Math.round(cx + 12 + Math.cos(ang) * 16);
    const hy = Math.round(20 + Math.sin(ang) * 18);
    const hz = Math.round(cz + 8 + t * 0.35);
    const r = 1.4 + (t / 24) * 3.8;
    const isBand = t === 6 || t === 15 || t === 23;
    g.ellipsoid(hx, hy, hz, r, r, r, isBand ? P.bronze : P.ivoryBone, isBand ? MAT_METAL : MAT_PLASTER);
  }

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 3. Copperanvil Fighter (`c2_rc_class_anvil_fighter`)
function buildShrineAnvilFighter(id, ctx) {
  const g = grid(98, 150, 76, VS_SHRINE);
  const cx = 49, cz = 38;
  stampReliquaryPedestal(g, cx, cz, 39, 28, P.darkBasalt, P.copper, P.charcoalCloth);

  // Heavy Ironwood & Bronze Armory Weapon-Rack Frame (`z = cz - 8`)
  for (const px of [cx - 24, cx + 24]) {
    g.box(px - 2, 14, cz - 10, px + 2, 86, cz - 6, P.ironwood, MAT_TIMBER);
    g.box(px - 3, 82, cz - 11, px + 3, 86, cz - 5, P.copper, MAT_METAL);
  }
  g.box(cx - 26, 48, cz - 10, cx + 26, 52, cz - 6, P.ironwood, MAT_TIMBER);
  g.box(cx - 26, 78, cz - 10, cx + 26, 82, cz - 6, P.ironwood, MAT_TIMBER);

  // Left Leaning Rectangular Curved Copperanvil Legion Tower Shield (`x = cx - 14`, `y = 14..98`)
  const sx = cx - 14;
  for (let y = 14; y <= 98; y += 1) {
    const leanZ = cz + 6 - Math.round(((y - 14) / 84) * 10);
    for (let dx = -17; dx <= 17; dx += 1) {
      const curve = Math.round((dx * dx) / 80);
      const z = leanZ - curve;
      const isRim = Math.abs(dx) >= 15 || y <= 16 || y >= 96 || y === 38 || y === 74;
      g.box(sx + dx, y, z - 1, sx + dx, y, z, isRim ? P.copper : P.darkIron, MAT_METAL);
    }
  }
  // Raised Copper Anvil Heraldic Boss on Tower Shield Center
  g.box(sx - 6, 52, cz + 1, sx + 6, 59, cz + 3, P.bronze, MAT_METAL);
  g.box(sx - 9, 59, cz + 1, sx + 9, 63, cz + 3, P.gold, MAT_METAL);

  // Right Upright Master-Forged Cruciform Longsword (`x = cx + 14`, `y = 14..142`)
  const lx = cx + 14, lz = cz + 1;
  // Steel blade (`y = 16..108`) resting point-down in brass scabbard chape (`y = 14..22`) + crossguard & grip at top (`y = 109..142`)
  g.box(lx - 3, 14, lz - 2, lx + 3, 22, lz + 2, P.copper, MAT_METAL);
  for (let y = 20; y <= 108; y += 1) {
    const hw = Math.max(1, Math.round(1.5 + ((y - 20) / 88) * 3.5));
    g.box(lx - hw, y, lz, lx + hw, y, lz, P.silver, MAT_METAL);
    if (hw >= 3) g.box(lx - 1, y, lz - 1, lx + 1, y, lz + 1, P.steel, MAT_METAL);
  }
  // Down-curved bronze cruciform quillons (`y = 106..113`), cord-wrapped grip & wheel pommel (`y = 114..142`)
  strand(g, [[lx - 17, 105, lz], [lx - 7, 110, lz], [lx + 7, 110, lz], [lx + 17, 105, lz]], P.bronze, 2, MAT_METAL);
  lathe(g, lx, lz, [[111, 2.5], [133, 2.2]], P.leather, MAT_FUR);
  lathe(g, lx, lz, [[134, 4.5], [139, 4.5], [142, 2.0]], P.gold, MAT_METAL);
  g.ellipsoid(lx, 137, lz + 2, 2, 2, 1.2, P.cinderGlow, MAT_GLOW);

  // Front-Right Mini Stone Anvil Block & Articulated Chainmail-and-Plate Gauntlet (`x = cx + 16, z = cz + 15`)
  g.box(cx + 6, 14, cz + 10, cx + 26, 22, cz + 21, P.slateStone, MAT_ASHLAR);
  // Sculpted plate cuff, chainmail backhand & 4 curled steel fingers
  g.box(cx + 8, 23, cz + 12, cx + 17, 28, cz + 19, P.copper, MAT_METAL);
  g.box(cx + 17, 23, cz + 12, cx + 24, 27, cz + 19, P.steel, MAT_METAL);
  for (let f = 0; f < 4; f += 1) {
    strand(g, [[cx + 24, 26, cz + 13 + f * 2], [cx + 27, 24, cz + 13 + f * 2]], P.silver, 0, MAT_METAL);
  }

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 4. Emerald Bough Ranger (`c2_rc_class_bough_ranger`)
function buildShrineBoughRanger(id, ctx) {
  const g = grid(96, 152, 76, VS_SHRINE);
  const cx = 48, cz = 38;

  // Ancient Moss-Draped Yew-Root & Forest Flagstone Woodland Base (`y = 0..18`)
  for (let y = 0; y <= 16; y += 1) {
    const r = 36 - Math.floor(y * 0.55);
    g.ellipsoid(cx, y, cz, r, 1, Math.round(r * 0.78), y < 7 ? P.mossStone : y < 13 ? P.yewWood : P.mossFoliage, y < 7 ? MAT_STONE : y < 13 ? MAT_TIMBER : MAT_FOLIAGE);
  }
  // Gnarled yew root fork rising on left to cradle the longbow (`x = cx - 16, y = 15..52`)
  strand(g, [[cx - 12, 14, cz - 2], [cx - 18, 34, cz], [cx - 15, 54, cz + 1]], P.ironwood, 3, MAT_TIMBER);
  strand(g, [[cx + 8, 14, cz - 4], [cx + 16, 28, cz - 2]], P.ironwood, 2.5, MAT_TIMBER);

  // Sweeping Yew-and-Horn Recurve Longbow (`反曲长弓`, `y = 18..144`) + Taut Bowstring
  const bowPts = [
    [cx - 8, 18, cz + 2],
    [cx - 17, 30, cz + 2],
    [cx - 24, 52, cz + 2],
    [cx - 16, 78, cz + 2],
    [cx - 16, 86, cz + 2],
    [cx - 25, 112, cz + 2],
    [cx - 18, 134, cz + 2],
    [cx - 7, 144, cz + 2],
  ];
  strand(g, bowPts, P.yewWood, 2, MAT_TIMBER);
  // Leather arrow-rest grip & carved ivory horn nocks + taut bowstring
  lathe(g, cx - 16, cz + 2, [[75, 2.8], [89, 2.8]], P.leather, MAT_FUR);
  g.ellipsoid(cx - 8, 18, cz + 2, 2.2, 2.5, 2.2, P.ivoryBone, MAT_PLASTER);
  g.ellipsoid(cx - 7, 144, cz + 2, 2.2, 2.5, 2.2, P.ivoryBone, MAT_PLASTER);
  strand(g, [[cx - 8, 19, cz + 2], [cx - 7, 143, cz + 2]], P.linen, 0, MAT_FABRIC);

  // Angled Forest-Leather Quiver Brimming with 4 White-Feathered Arrows (`白羽箭囊`, `x = cx + 14`)
  for (let t = 0; t <= 64; t += 1) {
    const qx = Math.round(cx + 8 + t * 0.16);
    const qy = 16 + t;
    const qz = Math.round(cz - 3 - t * 0.06);
    const isCollar = t >= 58 || (t >= 26 && t <= 29);
    g.ellipsoid(qx, qy, qz, isCollar ? 7.5 : 6.5, 1, isCollar ? 6.5 : 5.5, isCollar ? P.bronze : P.forestGreen, isCollar ? MAT_METAL : MAT_FUR);
  }
  for (const [ox, oz, topY] of [[-2, -1, 118], [2, 1, 124], [4, -2, 115], [0, 2, 121]]) {
    const bx = cx + 18 + ox, bz = cz - 7 + oz;
    const tx = bx + 4, tz = bz - 2;
    strand(g, [[bx, 78, bz], [tx, topY, tz]], P.spruce, 0, MAT_TIMBER);
    // White fletching vanes
    for (let fy = topY - 12; fy <= topY - 2; fy += 1) {
      const t = (fy - 78) / (topY - 78);
      const ax = Math.round(bx + (tx - bx) * t);
      const az = Math.round(bz + (tz - bz) * t);
      g.box(ax - 2, fy, az, ax + 2, fy, az, P.whiteFeather, MAT_FEATHER);
      g.box(ax, fy, az - 2, ax, fy, az + 2, P.whiteFeather, MAT_FEATHER);
    }
  }

  // Front-Center Falconer's Studded Leather Bracer & Glowing Emerald Tracking Stone (`z = cz + 12`)
  lathe(g, cx + 2, cz + 13, [[16, 6], [24, 5.5]], P.leather, MAT_FUR);
  g.box(cx - 4, 18, cz + 18, cx + 8, 20, cz + 19, P.bronze, MAT_METAL);
  g.ellipsoid(cx - 10, 17, cz + 14, 3, 2.5, 3, P.sporeGlow, MAT_GLOW);

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 5. Shadowcloak Rogue (`c2_rc_class_shadow_rogue`)
function buildShrineShadowRogue(id, ctx) {
  const g = grid(98, 134, 78, VS_SHRINE);
  const cx = 49, cz = 39;
  stampReliquaryPedestal(g, cx, cz, 39, 29, P.slateStone, P.darkIron, P.shadowIndigo);

  // Rear Timber Stand Draped with Sculpted Deep-Indigo Shadow Cloak (`暗影披风架`, `y = 14..118`)
  g.box(cx - 2, 14, cz - 14, cx + 2, 112, cz - 10, P.ironwood, MAT_TIMBER);
  g.box(cx - 20, 98, cz - 14, cx + 20, 102, cz - 10, P.ironwood, MAT_TIMBER);
  // Cascading hooded cloak folds connected directly down to pedestal (`y = 14..118`)
  for (let y = 14; y <= 104; y += 1) {
    const t = (y - 14) / 90;
    const hw = Math.round(24 - t * 6);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const foldZ = cz - 11 + Math.round(Math.sin(dx * 0.42 + y * 0.05) * 2.5 + (1 - t) * 3);
      g.box(cx + dx, y, foldZ - 2, cx + dx, y, foldZ, Math.abs(dx) >= hw - 1 ? P.crimsonVelvet : P.shadowIndigo, Math.abs(dx) >= hw - 1 ? MAT_SILK : MAT_FABRIC);
    }
  }
  // Peaked assassin cowl hood at top (`y = 102..122`)
  for (let dy = 0; dy <= 20; dy += 1) {
    const r = Math.max(2, 11 - Math.floor(dy * 0.45));
    g.ellipsoid(cx, 102 + dy, cz - 9 + Math.floor(dy * 0.25), r, 1, r, P.shadowIndigo, MAT_FABRIC);
  }
  g.clearBox(cx - 5, 104, cz - 5, cx + 5, 113, cz + 3);

  // Center Crossed Twin Venom-Edged Stiletto Daggers (`交叉淬毒双短剑`, `X` configuration at `z = cz + 1`)
  g.box(cx - 5, 14, cz - 2, cx + 5, 52, cz + 2, P.darkLeather, MAT_FUR);
  for (const s of [-1, 1]) {
    // Hilt at bottom-opposite -> blade tip high at top-side (`y = 26..106`)
    strand(g, [[cx - s * 20, 24, cz + 2], [cx - s * 10, 42, cz + 2]], P.darkLeather, 2, MAT_FUR);
    strand(g, [[cx - s * 15, 45, cz + 2], [cx - s * 5, 39, cz + 2]], P.darkIron, 1.5, MAT_METAL);
    strand(g, [[cx - s * 10, 42, cz + 2], [cx + s * 16, 92, cz + 2]], P.steel, 1.5, MAT_METAL);
    // Glowing emerald venom coating along upper blade tips!
    strand(g, [[cx + s * 12, 84, cz + 2], [cx + s * 22, 104, cz + 2]], P.venomGlow, 1, MAT_GLOW);
  }

  // Front-Left Coiled Hemp Rope & Four-Pronged Forged-Iron Grappling Hook (`飞爪绳盘`)
  const rx = cx - 20, rz = cz + 13;
  for (let ring = 4; ring <= 9; ring += 2.5) {
    for (let deg = 0; deg < 360; deg += 10) {
      const rad = (deg * Math.PI) / 180;
      g.ellipsoid(Math.round(rx + Math.cos(rad) * ring), 14 + Math.floor(ring * 0.2), Math.round(rz + Math.sin(rad) * ring), 1.6, 1.6, 1.6, P.spruce, MAT_FABRIC);
    }
  }
  g.box(rx - 1, 13, rz - 1, rx + 1, 32, rz + 1, P.darkIron, MAT_METAL);
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    strand(g, [[rx, 30, rz], [rx + Math.cos(a) * 7, 25, rz + Math.sin(a) * 7], [rx + Math.cos(a) * 8, 29, rz + Math.sin(a) * 8]], P.darkIron, 1, MAT_METAL);
  }

  // Front-Right Unrolled Leather Lockpick Tool Roll (`撬锁工具皮卷`) with 5 steel picks
  g.box(cx + 6, 14, cz + 7, cx + 28, 16, cz + 20, P.leather, MAT_FUR);
  for (let p = 0; p < 5; p += 1) {
    const px = cx + 9 + p * 4;
    g.box(px, 16, cz + 9, px + 1, 17, cz + 18, P.silver, MAT_METAL);
  }

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 6. Morningstar Dawn Cleric (`c2_rc_class_dawn_cleric`)
function buildShrineDawnCleric(id, ctx) {
  const g = grid(96, 146, 76, VS_SHRINE);
  const cx = 48, cz = 38;
  stampReliquaryPedestal(g, cx, cz, 38, 28, P.limestone, P.gold, P.crimsonVelvet);

  // Left-Center Gilded Sun-Corona Censer Flail (`鎏金日冕香炉连枷`, `y = 14..136`)
  const fx = cx - 14, fz = cz - 2;
  lathe(g, fx, fz, [[14, 5], [19, 3], [96, 2.5], [116, 3.5]], P.bronze, MAT_METAL);
  // Arched crozier suspension arm & linked iron chain suspending glowing sun-thurible censer (`cx + 2`)
  strand(g, [[fx, 116, fz], [fx + 6, 132, fz], [fx + 16, 134, fz], [fx + 20, 122, fz]], P.gold, 2, MAT_METAL);
  strand(g, [[fx + 20, 122, fz], [fx + 20, 94, fz]], P.darkIron, 1, MAT_METAL);
  // Perforated golden sun-corona thurible censer (`cx + 6, y = 66..94`)
  const tx = fx + 20;
  lathe(g, tx, fz, [[66, 2], [72, 9], [80, 11], [88, 8], [94, 3]], P.gold, MAT_METAL);
  g.ellipsoid(tx, 80, fz, 7.5, 4, 7.5, P.sunGlow, MAT_GLOW);
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    strand(g, [[tx + Math.cos(a) * 9, 80, fz + Math.sin(a) * 9], [tx + Math.cos(a) * 14, 80, fz + Math.sin(a) * 14]], P.gold, 1, MAT_METAL);
  }

  // Front-Left Cut-Crystal Holy Water Vial (`圣水琉璃瓶`)
  const vx = cx - 2, vz = cz + 13;
  lathe(g, vx, vz, [[14, 5], [18, 7.5], [27, 7.5], [33, 3], [38, 3.5]], P.silver, MAT_GLASS);
  lathe(g, vx, vz, [[17, 5.5], [26, 5.5]], P.astralGlow, MAT_GLOW);
  lathe(g, vx, vz, [[38, 2.5], [43, 4], [46, 1.5]], P.gold, MAT_METAL);

  // Right Three-Branched Wrought-Gold Sanctuary Prayer Candelabra (`祈祷烛台`, `x = cx + 21`)
  const kx = cx + 21, kz = cz + 2;
  lathe(g, kx, kz, [[14, 7], [18, 3], [56, 2.2]], P.gold, MAT_METAL);
  strand(g, [[kx - 11, 56, kz], [kx - 7, 46, kz], [kx, 44, kz], [kx + 7, 46, kz], [kx + 11, 56, kz]], P.gold, 1.5, MAT_METAL);
  for (const [bx, baseH] of [[kx - 11, 56], [kx, 56], [kx + 11, 56]]) {
    const topH = bx === kx ? 78 : 72;
    lathe(g, bx, kz, [[baseH, 3.2], [baseH + 2, 2.2], [topH, 2.0]], P.ivoryBone, MAT_PLASTER);
    g.ellipsoid(bx, topH + 3, kz, 1.8, 3.5, 1.8, P.sunGlow, MAT_GLOW);
  }

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 7. Mistfen Druid (`c2_rc_class_mistfen_druid`)
function buildShrineMistfenDruid(id, ctx) {
  const g = grid(98, 152, 78, VS_SHRINE);
  const cx = 49, cz = 39;

  // Moss-Blanketed Mistfen Karst Stone & Spring-Pool Mound (`y = 0..18`)
  for (let y = 0; y <= 16; y += 1) {
    const rx = 40 - Math.floor(y * 0.6);
    const rz = 30 - Math.floor(y * 0.45);
    g.ellipsoid(cx, y, cz, rx, 1, rz, y < 8 ? P.mossStone : P.mossFoliage, y < 8 ? MAT_STONE : MAT_FOLIAGE);
  }
  g.ellipsoid(cx + 8, 16, cz + 8, 9, 1, 7, P.sporeGlow, MAT_GLOW);

  // Center-Tall Vine-Wrapped Antler Spiritwood Staff (`盘藤鹿角灵木杖`, `y = 15..146`)
  const staffPts = [
    [cx, 15, cz - 2],
    [cx - 3, 44, cz - 1],
    [cx + 2, 76, cz - 2],
    [cx - 1, 106, cz - 1],
  ];
  strand(g, staffPts, P.ironwood, 3, MAT_TIMBER);
  // Spiraling emerald vine wrapping up the staff shaft
  const vinePts = [];
  for (let i = 0; i <= 18; i += 1) {
    const y = 17 + i * 5;
    const a = i * 0.7;
    vinePts.push([cx + Math.cos(a) * 4, y, cz - 1 + Math.sin(a) * 4]);
  }
  strand(g, vinePts, P.mossFoliage, 1, MAT_FOLIAGE);

  // Twin sweeping stag-antler crown (`y = 106..145`) cradling a connected glowing jade heart-gem!
  for (const s of [-1, 1]) {
    strand(g, [[cx - 1, 106, cz - 1], [cx + s * 13, 116, cz - 1], [cx + s * 20, 132, cz], [cx + s * 14, 145, cz + 1]], P.ivoryBone, 2.2, MAT_PLASTER);
    strand(g, [[cx + s * 13, 116, cz - 1], [cx + s * 8, 126, cz + 1]], P.ivoryBone, 1.5, MAT_PLASTER);
    strand(g, [[cx + s * 18, 128, cz], [cx + s * 24, 138, cz - 2]], P.ivoryBone, 1.4, MAT_PLASTER);
  }
  // Living vine tendril cradling the glowing emerald heart-crystal inside the antler crown
  strand(g, [[cx - 1, 106, cz - 1], [cx, 124, cz]], P.mossFoliage, 1.2, MAT_FOLIAGE);
  g.ellipsoid(cx, 125, cz, 5, 7, 5, P.sporeGlow, MAT_GLOW);

  // Left Tiered Bioluminescent Emerald Spore-Mushroom Cluster (`发光翡翠孢蕈`)
  for (const [mx, mz, mh, mr] of [[cx - 21, cz + 4, 46, 11], [cx - 12, cz + 13, 34, 8], [cx - 27, cz + 13, 29, 6]]) {
    strand(g, [[mx, 15, mz], [mx + 1, mh - 5, mz]], P.ivoryBone, 2, MAT_FOLIAGE);
    g.ellipsoid(mx + 1, mh - 4, mz, mr - 2, 2, mr - 2, P.sporeGlow, MAT_GLOW);
    g.ellipsoid(mx + 1, mh - 1, mz, mr, 4, mr, P.monkTeal, MAT_FOLIAGE);
  }

  // Front-Right Crescent-Bladed Bronze Herbalist Ritual Sickle (`草药镰刀`)
  strand(g, [[cx + 10, 17, cz + 16], [cx + 18, 22, cz + 13]], P.yewWood, 2, MAT_TIMBER);
  const sicklePts = [];
  for (let i = 0; i <= 12; i += 1) {
    const a = -0.3 + (i / 12) * 2.3;
    sicklePts.push([cx + 22 + Math.cos(a) * 9, 24 + i * 0.5, cz + 9 + Math.sin(a) * 8]);
  }
  strand(g, sicklePts, P.bronze, 1.3, MAT_METAL);

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 8. Astral Grimoire Wizard (`c2_rc_class_astral_wizard`)
function buildShrineAstralWizard(id, ctx) {
  const g = grid(98, 150, 78, VS_SHRINE);
  const cx = 49, cz = 39;
  stampReliquaryPedestal(g, cx, cz, 39, 29, P.slateStone, P.gold, P.astralIndigo);

  // Center-Left Gimbal-Cradled Brass Armillary Astrolabe Sphere (`悬浮嵌接星轨黄铜浑天法球`, `y = 14..122`)
  const ax = cx - 8, az = cz - 4, ay = 86;
  lathe(g, ax, az, [[14, 8], [20, 4], [56, 2.8]], P.gold, MAT_METAL);
  // Semicircular brass meridian cradle fork supporting the armillary rings
  const forkPts = [];
  for (let deg = -90; deg <= 90; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    forkPts.push([ax + Math.sin(rad) * 24, ay - Math.cos(rad) * 24, az]);
  }
  strand(g, [[ax, 56, az], [ax, ay - 24, az]], P.gold, 2, MAT_METAL);
  strand(g, forkPts, P.gold, 1.5, MAT_METAL);

  // Three intersecting tilted brass ecliptic/equatorial rings + central polar axis & blazing star-orb!
  strand(g, [[ax, ay - 23, az], [ax, ay + 24, az]], P.bronze, 1.2, MAT_METAL);
  g.ellipsoid(ax, ay, az, 6.5, 6.5, 6.5, P.astralGlow, MAT_GLOW);
  for (const tilt of [0.42, -0.52, 1.15]) {
    const ringPts = [];
    for (let deg = 0; deg <= 360; deg += 12) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.cos(rad) * 20;
      const rz0 = Math.sin(rad) * 20;
      ringPts.push([
        ax + rx,
        ay + rz0 * Math.sin(tilt),
        az + rz0 * Math.cos(tilt),
      ]);
    }
    strand(g, ringPts, P.gold, 1.1, MAT_METAL);
  }

  // Right-Tall Arcane Prism-Crystal Staff (`奥术水晶杖`, `x = cx + 22, y = 14..144`)
  const sx = cx + 22, sz = cz - 2;
  lathe(g, sx, sz, [[14, 3.2], [108, 2.4]], P.walnut, MAT_TIMBER);
  for (let sy = 22; sy <= 102; sy += 16) {
    lathe(g, sx, sz, [[sy, 3.0], [sy + 2, 3.0]], P.silver, MAT_METAL);
  }
  // Silver four-claw setting holding faceted cyan astral crystal spire (`y = 108..144`)
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2;
    strand(g, [[sx, 108, sz], [sx + Math.cos(a) * 7, 120, sz + Math.sin(a) * 7], [sx + Math.cos(a) * 4, 130, sz + Math.sin(a) * 4]], P.silver, 1.2, MAT_METAL);
  }
  lathe(g, sx, sz, [[113, 2], [124, 5.5], [134, 4.5], [144, 1]], P.astralGlow, MAT_GLOW);

  // Front-Left Open Illuminated Star-Chart Grimoire (`摊开星图魔导书`)
  const bx = cx - 4, bz = cz + 14;
  g.box(bx - 16, 14, bz - 8, bx + 16, 19, bz + 9, P.astralIndigo, MAT_SILK);
  for (let p = 0; p <= 14; p += 1) {
    const py = 19 + Math.floor(p * 0.35);
    g.box(bx - 15 + p, py, bz - 7, bx - 14 + p, py + 2, bz + 8, P.parchment, MAT_FABRIC);
    g.box(bx + 14 - p, py, bz - 7, bx + 15 - p, py + 2, bz + 8, P.parchment, MAT_FABRIC);
  }
  // Glowing star-chart constellation circle inked on open vellum pages
  g.ellipsoid(bx - 7, 23, bz, 4, 1, 4, P.astralGlow, MAT_GLOW);
  strand(g, [[bx + 4, 23, bz - 4], [bx + 10, 22, bz + 3], [bx + 6, 23, bz + 5]], P.gold, 0, MAT_METAL);

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 9. Cinderblood Sorcerer (`c2_rc_class_cinder_sorcerer`)
function buildShrineCinderSorcerer(id, ctx) {
  const g = grid(96, 142, 78, VS_SHRINE);
  const cx = 48, cz = 39;

  // Cracked Volcanic Basalt & Flowing Magma-Vein Heraldic Dais (`流火纹章基座`, `y = 0..18`)
  stampReliquaryPedestal(g, cx, cz, 38, 28, P.darkBasalt, P.copper, P.crimsonVelvet);
  strand(g, [[cx - 24, 13, cz + 14], [cx, 14, cz + 8], [cx + 22, 13, cz + 16]], P.cinderGlow, 1.2, MAT_GLOW);

  // Elevated Obsidian Pillar Supporting the Obsidian Dragon-Scale Molten Circlet Crown (`黑曜龙鳞熔核法冠`, `y = 14..134`)
  lathe(g, cx, cz - 2, [[14, 10], [28, 6], [56, 5], [64, 9]], P.darkBasalt, MAT_ASHLAR);
  // Circular dragon-scale crown band (`r = 16`, `y = 64..78`) + 6 swept obsidian horn spires + central molten core!
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * 16);
    const rz = Math.round(cz - 2 + Math.sin(rad) * 16);
    g.box(rx - 1, 64, rz - 1, rx + 1, 76, rz + 1, P.dragonScale, MAT_SCALE);
    if (deg % 30 === 0) {
      g.box(rx - 1, 63, rz - 1, rx + 1, 65, rz + 1, P.gold, MAT_METAL);
    }
  }
  // Connect crown band solidly to central pillar cushion (`y = 63..66`)
  lathe(g, cx, cz - 2, [[62, 15], [66, 16]], P.crimsonVelvet, MAT_SILK);
  // Front & Rear Swept Dragon-Horn Spires + Blazing Molten-Core Crown Jewel (`y = 76..134`)
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3 + Math.PI / 2;
    const isFront = k === 0;
    const spireH = isFront ? 54 : k % 2 === 0 ? 38 : 28;
    strand(
      g,
      [
        [cx + Math.cos(a) * 16, 75, cz - 2 + Math.sin(a) * 16],
        [cx + Math.cos(a) * 19, 75 + spireH * 0.55, cz - 2 + Math.sin(a) * 19],
        [cx + Math.cos(a) * 14, 75 + spireH, cz - 2 + Math.sin(a) * 14],
      ],
      isFront ? P.gold : P.dragonScale,
      isFront ? 2.0 : 1.6,
      isFront ? MAT_METAL : MAT_SCALE
    );
  }
  lathe(g, cx, cz + 14, [[74, 3], [84, 5.5], [94, 2]], P.cinderGlow, MAT_GLOW);

  // Flanking Erupting Cinder-Quartz Crystal Clusters (`x = cx - 24` & `cx + 24`)
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 20, 14, cz - 4], [cx + s * 28, 56, cz - 8]], P.rubyGem, 3, MAT_GLASS);
    strand(g, [[cx + s * 22, 14, cz + 4], [cx + s * 30, 44, cz + 8]], P.cinderGlow, 2.2, MAT_GLOW);
  }

  // Front-Center Crimson Flame-Cluster Amulet on Gold Chain (`赤焰晶簇护符`)
  strand(g, [[cx - 12, 24, cz + 10], [cx - 8, 16, cz + 18], [cx, 15, cz + 20], [cx + 8, 16, cz + 18], [cx + 12, 24, cz + 10]], P.gold, 1, MAT_METAL);
  g.ellipsoid(cx, 17, cz + 19, 5, 3, 4, P.gold, MAT_METAL);
  g.ellipsoid(cx, 19, cz + 19, 3.5, 4, 3, P.cinderGlow, MAT_GLOW);

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 10. Ancient Pact Warlock (`c2_rc_class_abyssal_warlock`)
function buildShrineAbyssalWarlock(id, ctx) {
  const g = grid(98, 144, 78, VS_SHRINE);
  const cx = 49, cz = 39;
  stampReliquaryPedestal(g, cx, cz, 39, 29, P.eldritchSlate, P.silver, P.abyssViolet);

  // Left Upright Chain-Bound Amethyst Eldritch-Eye Grimoire (`紫晶邪眼锁链魔典`, `x = cx - 10, y = 14..116`)
  const gx = cx - 10, gz = cz - 2;
  g.box(gx - 16, 14, gz - 6, gx + 14, 24, gz + 6, P.darkIron, MAT_METAL);
  // Thick tilted tome block (`y = 20..112`)
  for (let y = 20; y <= 112; y += 1) {
    const zShift = Math.round(((y - 20) / 92) * -6);
    g.box(gx - 15, y, gz + zShift - 5, gx + 13, y, gz + zShift - 2, P.abyssViolet, MAT_SILK);
    g.box(gx - 13, y, gz + zShift - 1, gx + 12, y, gz + zShift + 2, P.parchment, MAT_FABRIC);
    g.box(gx - 15, y, gz + zShift + 3, gx + 13, y, gz + zShift + 5, P.abyssViolet, MAT_SILK);
  }
  // Crossed dark-iron binding chains (`strand`) & raised glowing Amethyst Eldritch Eye boss on front cover!
  strand(g, [[gx - 16, 32, gz + 5], [gx + 14, 96, gz]], P.darkIron, 1.5, MAT_METAL);
  strand(g, [[gx + 14, 32, gz + 5], [gx - 16, 96, gz]], P.darkIron, 1.5, MAT_METAL);
  g.ellipsoid(gx - 1, 66, gz + 4, 8, 6, 3, P.silver, MAT_METAL);
  g.ellipsoid(gx - 1, 66, gz + 6, 5.5, 4, 2, P.pactGlow, MAT_GLOW);
  g.box(gx - 1, 63, gz + 7, gx - 1, 69, gz + 8, P.darkBasalt, MAT_ASHLAR); // vertical slit pupil!

  // Right Wavy-Bladed Black-Iron Ritual Kris Dagger (`黑铁祭仪短刃`, `x = cx + 19, y = 14..134`)
  const dx = cx + 19, dz = cz - 1;
  lathe(g, dx, dz, [[14, 6], [22, 3.5]], P.eldritchSlate, MAT_ASHLAR);
  // Wavy flame-serpent kris blade (`y = 22..104`) + serpent crossguard & amethyst pommel (`y = 105..134`)
  for (let y = 22; y <= 104; y += 1) {
    const waveX = dx + Math.round(Math.sin((y - 22) * 0.19) * 3.2);
    const hw = Math.max(1, Math.round(1 + ((y - 22) / 82) * 3.2));
    g.box(waveX - hw, y, dz, waveX + hw, y, dz, P.darkIron, MAT_METAL);
    if (y % 6 < 3 && hw >= 2) g.set(waveX, y, dz + 1, P.pactGlow(waveX, y, dz + 1), MAT_GLOW);
  }
  strand(g, [[dx - 11, 108, dz], [dx, 105, dz], [dx + 11, 108, dz]], P.silver, 1.8, MAT_METAL);
  lathe(g, dx, dz, [[107, 2.5], [126, 2.2]], P.darkLeather, MAT_FUR);
  g.ellipsoid(dx, 130, dz, 3.8, 4.2, 3.8, P.pactGlow, MAT_GLOW);

  // Front-Right Unrolled Wax-Sealed Pact Parchment Scroll (`契约羊皮卷`)
  lathe(g, cx + 8, cz + 16, [[15, 2.5], [17, 2.5]], P.parchment, MAT_FABRIC);
  g.box(cx + 6, 14, cz + 8, cx + 28, 16, cz + 18, P.parchment, MAT_FABRIC);
  g.box(cx + 26, 14, cz + 8, cx + 30, 18, cz + 18, P.parchment, MAT_FABRIC);
  g.ellipsoid(cx + 16, 17, cz + 14, 3, 1.2, 3, P.rubyGem, MAT_GLAZE);

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 11. Omnia Collegium Bard (`c2_rc_class_luthier_bard`)
function buildShrineLuthierBard(id, ctx) {
  const g = grid(100, 148, 78, VS_SHRINE);
  const cx = 50, cz = 39;
  stampReliquaryPedestal(g, cx, cz, 40, 29, P.limestone, P.gold, P.crimsonVelvet);

  // Left-Center Carved Pearwood Ribbed Master Lute (`雕花梨木鲁特琴`, `x = cx - 10, y = 16..138`)
  const lx = cx - 10, lz = cz - 1;
  g.box(lx - 10, 14, lz - 6, lx + 10, 22, lz + 4, P.walnut, MAT_TIMBER);
  // Bulbous pear-shaped ribbed lute soundbox (`y = 18..76`) with flat spruce soundboard on `+Z`
  for (let y = 18; y <= 76; y += 1) {
    const t = (y - 18) / 58;
    const rx = Math.round(Math.sin(Math.pow(t, 0.72) * Math.PI) * 18);
    const rz = Math.round(rx * 0.72);
    if (rx < 2) continue;
    for (let dz = -rz; dz <= 3; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz < 0 ? (dz * dz) / (rz * rz) : 0) > 1) continue;
        if (dz >= 2) {
          g.set(lx + dx, y, lz + dz, P.spruce(lx + dx, y, lz + dz), MAT_TIMBER);
        } else {
          const rib = Math.floor((Math.atan2(dz, dx) + Math.PI) * 5) % 2 === 0;
          g.set(lx + dx, y, lz + dz, (rib ? P.pearwood : P.walnut)(lx + dx, y, lz + dz), MAT_TIMBER);
        }
      }
    }
  }
  // Carved golden rose soundhole, ebony bridge, fretted neck (`y = 74..122`) & angled pegbox (`y = 122..138`)
  g.ellipsoid(lx, 50, lz + 3, 5, 5, 1, P.gold, MAT_METAL);
  g.box(lx - 6, 32, lz + 3, lx + 6, 34, lz + 4, P.ironwood, MAT_TIMBER);
  g.box(lx - 3, 72, lz - 1, lx + 3, 122, lz + 2, P.ironwood, MAT_TIMBER);
  for (let fy = 78; fy <= 118; fy += 6) {
    g.box(lx - 3, fy, lz + 2, lx + 3, fy, lz + 2, P.gold, MAT_METAL);
  }
  strand(g, [[lx, 121, lz + 1], [lx, 136, lz - 9]], P.pearwood, 2.5, MAT_TIMBER);
  for (const py of [125, 130, 134]) {
    g.box(lx - 6, py, lz - 5, lx + 6, py + 1, lz - 4, P.gold, MAT_METAL);
  }

  // Right-Rear Swept-Hilt Silver Duelist Rapier (`银帆刺剑`, `x = cx + 22, y = 14..142`)
  const rx = cx + 22, rz = cz - 5;
  g.box(rx - 2, 14, rz - 2, rx + 2, 22, rz + 2, P.gold, MAT_METAL);
  strand(g, [[rx, 20, rz], [rx, 114, rz]], P.silver, 1.1, MAT_METAL);
  // Ornate swept basket hilt (`y = 112..126`) & grip (`y = 115..140`)
  g.ellipsoid(rx, 115, rz, 6, 2, 6, P.gold, MAT_METAL);
  strand(g, [[rx - 8, 115, rz], [rx - 6, 128, rz], [rx, 136, rz]], P.gold, 1, MAT_METAL);
  lathe(g, rx, rz, [[116, 2], [136, 1.8], [140, 3]], P.crimsonVelvet, MAT_SILK);

  // Front-Right Velvet Cavalier Hat with Sweeping Silver Feather Plume (`银羽礼帽`) + Rolled Music Scroll
  const hx = cx + 16, hz = cz + 12;
  g.ellipsoid(hx, 16, hz, 12, 2, 10, P.royalBlue, MAT_SILK);
  lathe(g, hx, hz, [[17, 8], [24, 7]], P.royalBlue, MAT_SILK);
  lathe(g, hx, hz, [[17, 8.5], [19, 8.5]], P.gold, MAT_METAL);
  strand(g, [[hx + 6, 19, hz + 2], [hx + 14, 29, hz - 2], [hx + 18, 42, hz - 8]], P.whiteFeather, 2.2, MAT_FEATHER);

  // Rolled parchment score scroll at front center
  for (let sx = cx - 8; sx <= cx + 4; sx += 1) {
    g.ellipsoid(sx, 16, cz + 16, 1, 2.5, 2.5, sx === cx - 2 ? P.gold : P.parchment, sx === cx - 2 ? MAT_METAL : MAT_FABRIC);
  }

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 12. Astral Ascetic Monk (`c2_rc_class_monastic_monk`)
function buildShrineMonasticMonk(id, ctx) {
  const g = grid(102, 138, 78, VS_SHRINE);
  const cx = 51, cz = 39;

  // Carved Bluestone Lotus-Petal Meditation Pedestal (`莲纹青石座`, `y = 0..18`)
  lathe(g, cx, cz, [[0, 36], [5, 34], [9, 28], [14, 31], [17, 27]], P.bluestone, MAT_ASHLAR);
  lathe(g, cx, cz, [[17, 24], [18, 23]], P.monkTeal, MAT_SILK);
  // 12 sculpted stone lotus petals ringing the upper plinth
  for (let k = 0; k < 12; k += 1) {
    const a = (k * Math.PI) / 6;
    const px = Math.round(cx + Math.cos(a) * 29);
    const pz = Math.round(cz + Math.sin(a) * 29);
    g.ellipsoid(px, 14, pz, 4.5, 4.5, 4.5, P.limestone, MAT_ASHLAR);
    g.set(Math.round(cx + Math.cos(a) * 31), 18, Math.round(cz + Math.sin(a) * 31), P.gold(px, 18, pz), MAT_METAL);
  }

  // Twin Notched Ironwood Rest Pillars Supporting the Diagonal Brass-Ferruled Bo Staff (`缠布包铜齐眉棍`)
  for (const [px, topY] of [[cx - 20, 46], [cx + 16, 94]]) {
    g.box(px - 2, 18, cz - 6, px + 2, topY, cz - 2, P.ironwood, MAT_TIMBER);
    g.box(px - 4, topY - 3, cz - 6, px + 4, topY + 2, cz - 2, P.bronze, MAT_METAL);
  }
  // Diagonal Bo Staff (`(-36, 28, cz-4)` -> `(+34, 118, cz-4)`) with chased brass end-ferrules & linen grip wraps!
  const p0 = [cx - 35, 28, cz - 4];
  const p1 = [cx + 33, 118, cz - 4];
  for (let i = 0; i <= 68; i += 1) {
    const t = i / 68;
    const sx = Math.round(p0[0] + (p1[0] - p0[0]) * t);
    const sy = Math.round(p0[1] + (p1[1] - p0[1]) * t);
    const sz = p0[2];
    const isFerrule = i <= 8 || i >= 60;
    const isWrap = i >= 24 && i <= 44;
    const paintFn = isFerrule ? P.gold : isWrap ? P.linen : P.pearwood;
    g.ellipsoid(sx, sy, sz, 2.8, 2.8, 2.8, paintFn, isFerrule ? MAT_METAL : isWrap ? MAT_FABRIC : MAT_TIMBER);
  }

  // Draped Loop of 16 Cast-Bronze Prayer Beads (`青铜念珠`) hanging over the right staff rest down to lotus base
  const beadPts = [];
  for (let b = 0; b <= 16; b += 1) {
    const ang = (b / 16) * Math.PI * 2;
    const bx = Math.round(cx + 16 + Math.cos(ang) * 9);
    const by = Math.max(19, Math.round(56 + Math.sin(ang) * 24));
    const bz = Math.round(cz - 2 + Math.sin(ang * 0.5) * 3);
    beadPts.push([bx, by, bz]);
    g.ellipsoid(bx, by, bz, 2.4, 2.4, 2.4, b === 8 ? P.sunGlow : P.bronze, b === 8 ? MAT_GLOW : MAT_METAL);
  }
  strand(g, beadPts, P.bronze, 1.0, MAT_METAL);
  g.box(cx + 14, 78, cz - 4, cx + 18, 82, cz, P.bronze, MAT_METAL);

  // Front-Center Tripod Zen Bronze Incense Burner (`禅香炉`) with Curling Connected Sandalwood Smoke Wisp
  const ix = cx - 2, iz = cz + 11;
  for (const a of [0, 2.1, 4.2]) {
    strand(g, [[ix + Math.cos(a) * 6, 18, iz + Math.sin(a) * 6], [ix + Math.cos(a) * 4, 23, iz + Math.sin(a) * 4]], P.bronze, 1.5, MAT_METAL);
  }
  lathe(g, ix, iz, [[22, 5], [27, 8.5], [32, 7.5], [35, 5], [39, 2]], P.bronze, MAT_METAL);
  g.ellipsoid(ix, 33, iz, 5, 1.5, 5, P.sunGlow, MAT_GLOW);
  // Removed baked static incense smoke wisp (dynamic VFX handles smoke); glowing ember remains in censer

  pruneToMainComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Part B: 2 Articulated Biped Human Race Sculpts (`archetype: 'biped'`, `vs = 0.018m`)
 *   13. `c2_rc_race_morningstar_human` (~1.764m, 98 cells tall, 16 bones)
 *   14. `c2_rc_race_steppe_nomad_human` (~1.800m, 100 cells tall, 16 bones)
 * ========================================================================== */

/**
 * Custom natural human locomotion, combat strike & heroic battle-cry solver layered atop `VoxelV3RigKernel`.
 */
function solveHumanBipedPose(n, t, clip) {
  const { name, rotation: r, side } = n;
  const isRun = clip === 'run';
  const isWalk = clip === 'walk';
  const pace = 4 * (isRun ? 1.85 : 1);
  const beat = t * pace;

  if (isWalk || isRun) {
    const stride = isRun ? 0.68 : 0.38;
    // Contra-lateral human arm swing (left arm swings forward with right leg!)
    const armPhase = name.includes('_L_') ? 0 : Math.PI;
    const armSwing = Math.sin(beat + armPhase);
    if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.x = stride * 0.85 * armSwing;
      r.z = side * 0.08;
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x = -(isRun ? 0.55 : 0.25) + Math.min(0, armSwing * stride * 0.5);
    } else if (name === 'foot_L' || name === 'foot_R') {
      const legPhase = name.endsWith('_L') ? Math.PI : 0;
      r.x = -stride * 0.35 * Math.cos(beat + legPhase);
    } else if (name === 'torso') {
      r.y = 0.12 * stride * Math.sin(beat);
    }
  } else if (clip === 'attack') {
    const strike = Math.sin(5 * t);
    if (name === 'torso') {
      r.y = -0.34 * strike;
    } else if (name === 'arm_R_upper') {
      r.x = -0.95 - 0.55 * strike;
      r.z = 0.18;
    } else if (name === 'arm_R_lower') {
      r.x = -0.45 + 0.35 * strike;
    } else if (name === 'arm_L_upper') {
      r.x = -0.35 + 0.25 * strike;
      r.z = -0.22;
    } else if (name === 'leg_L_upper') {
      r.x = -0.22 * Math.abs(strike);
    } else if (name === 'leg_R_upper') {
      r.x = 0.22 * Math.abs(strike);
    }
  } else if (clip === 'roar') {
    const surge = 0.6 + 0.4 * Math.sin(4 * t);
    if (name === 'torso') {
      r.x = -0.16 * surge;
    } else if (name === 'head') {
      r.x = -0.24 * surge;
    } else if (name === 'jaw') {
      r.x = 0.52 + 0.24 * Math.sin(5 * t);
    } else if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.x = -0.78 - 0.22 * Math.sin(4 * t);
      r.z = side * (0.38 + 0.12 * surge);
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x = -0.52 - 0.15 * Math.cos(4 * t);
    }
  } else {
    // Subtle lifelike idle breathing & shoulder poise
    if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.z = side * (0.06 + 0.025 * Math.sin(2 * t));
      r.x = 0.03 * Math.cos(2 * t + side);
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x = -0.10 - 0.03 * Math.sin(2 * t);
    }
  }
}

/**
 * Helper to sculpt an individual bone directly in global bind-pose lattice coordinates `(gx, gy, gz)`.
 */
function makeGlobalBoneWriter(g, origin, anchor) {
  const ox = origin[0] - anchor[0];
  const oy = origin[1] - anchor[1];
  const oz = origin[2] - anchor[2];
  return {
    box(gx0, gy0, gz0, gx1, gy1, gz1, color, mat = 1) {
      g.box(gx0 - ox, gy0 - oy, gz0 - oz, gx1 - ox, gy1 - oy, gz1 - oz, color, mat);
    },
    clear(gx, gy, gz) {
      g.clear(gx - ox, gy - oy, gz - oz);
    },
    clearBox(gx0, gy0, gz0, gx1, gy1, gz1) {
      g.clearBox(gx0 - ox, gy0 - oy, gz0 - oz, gx1 - ox, gy1 - oy, gz1 - oz);
    },
    ellipsoid(gcx, gcy, gcz, rx, ry, rz, color, mat = 1) {
      g.ellipsoid(gcx - ox, gcy - oy, gcz - oz, rx, ry, rz, color, mat);
    },
    set(gx, gy, gz, color, mat = 1) {
      const c = typeof color === 'function' ? color(gx - ox, gy - oy, gz - oz) : color;
      g.set(gx - ox, gy - oy, gz - oz, c, mat);
    },
    strand(pts, color, r = 0, mat = 1) {
      strand(
        g,
        pts.map(([x, y, z]) => [x - ox, y - oy, z - oz]),
        color,
        r,
        mat
      );
    },
  };
}

function buildHumanBipedRig(id, ctx, variant) {
  const isNomad = variant === 'steppe_nomad';
  const { bone, complete } = rig(id, VS_BIPED, 'biped', ctx, { solve: solveHumanBipedPose });

  const skin = isNomad ? P.steppeSkin : P.fairSkin;
  const skinShade = isNomad ? P.steppeSkinShade : P.fairSkinRosy;
  const hair = isNomad ? P.ebonyHair : P.chestnutHair;
  const coatMain = isNomad ? P.steppeOchre : P.royalBlue;
  const coatSub = isNomad ? P.steppeSand : P.linen;
  const trimMetal = isNomad ? P.bronze : P.gold;
  const trouser = isNomad ? P.earthCloth : P.charcoalCloth;
  const boot = isNomad ? P.darkLeather : P.leather;
  const eyeHex = isNomad ? 0x5c381c : 0x28559a;

  bone('root', null, [0, 0, 0]);

  // 1. Pelvis, War-Belt / Steppe Sash & Tunic Skirts (`y = 46..56`)
  bone('pelvis', 'root', [0, 51, 0], [27, 17, 19], [13, 8, 9], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, 51, 0], [ax, ay, az]);
    w.ellipsoid(0, 51, 0, 8.5, 4.5, 5.2, coatMain);
    // Split coat/deel skirt tails around upper thighs (`y = 46..52`)
    w.box(-9, 46, -5, 9, 53, 5, coatMain);
    w.clearBox(-2, 46, -2, 2, 48, 6); // front center slit
    // Wide leather belt / embroidered nomad girdle (`y = 53..56`) + buckle/turquoise clasp + hip pouch
    w.box(-9, 53, -5, 9, 56, 5, isNomad ? P.leather : P.darkLeather);
    w.box(-2, 53, 5, 2, 56, 6, trimMetal, MAT_METAL);
    if (isNomad) {
      w.set(0, 54, 6, P.turquoise, MAT_METAL);
      w.box(8, 48, -3, 10, 54, 3, P.creamFur);
    } else {
      w.box(-10, 49, -2, -8, 54, 3, P.leather);
    }
    pruneToMainComponent(g, ax, ay, az);
  });

  // 2. Torso, Doublet / Fur-Collared Steppe Coat & Half-Cape / Quiver (`y = 56..79`)
  bone('torso', 'pelvis', [0, 57, 0], [31, 30, 25], [15, 2, 12], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, 57, 0], [ax, ay, az]);
    // Tapered athletic waist (`y = 56..64`) expanding into chest & shoulders (`y = 65..78`)
    w.box(-8, 56, -4, 8, 64, 4, coatMain);
    w.box(-10, 64, -5, 10, 77, 5, coatMain);
    w.ellipsoid(0, 71, 1, 9.5, 6.5, 5.5, coatMain);

    if (isNomad) {
      // Diagonal overlapping nomad deel lapel (`steppeSand`) & thick shearling fur collar (`y = 74..79`)
      w.strand([[-6, 76, 5], [5, 58, 5]], coatSub, 2);
      w.box(-9, 75, -5, 9, 79, 5, P.creamFur);
      w.clearBox(-3, 76, 2, 3, 79, 6);
      // Strapped leather-and-horn archer quiver & bow-case diagonally across back (`z = -11..-5`)
      w.strand([[-7, 76, 5], [6, 60, -5]], P.darkLeather, 1);
      w.box(-6, 58, -10, 4, 76, -5, P.leather);
      w.box(-5, 75, -11, 3, 80, -7, P.whiteFeather);
    } else {
      // Morningstar ivory plastron doublet front, gold trim piping & flowing sapphire traveller half-cape!
      w.box(-5, 58, 4, 5, 75, 5, coatSub);
      w.box(-1, 58, 5, 1, 75, 5, trimMetal, MAT_METAL);
      w.box(-6, 75, -4, 6, 79, 5, trimMetal, MAT_METAL);
      // Flowing layered traveller cape draped down the back (`z = -12..-5, y = 48..77`)
      for (let cy = 48; cy <= 77; cy += 1) {
        const t = (77 - cy) / 29;
        const hw = Math.round(8 + t * 3);
        const czBack = -6 - Math.round(t * 6);
        w.box(-hw, cy, czBack, hw, cy, Math.min(-5, czBack + 2), cy <= 49 ? trimMetal : P.royalBlue, cy <= 49 ? MAT_METAL : 1);
      }
    }
    // Guarantee solid shoulder socket bridge at `x = -11..11, y = 73..77`
    w.box(-11, 73, -3, 11, 77, 3, isNomad ? P.wolfFur : trimMetal, isNomad ? 1 : MAT_METAL);
    pruneToMainComponent(g, ax, ay, az);
  });

  // 3. Neck (`y = 79..84`)
  bone('neck_0', 'torso', [0, 79, 0], [13, 10, 13], [6, 1, 6], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, 79, 0], [ax, ay, az]);
    w.box(-3, 79, -3, 3, 84, 2, skinShade);
    pruneToMainComponent(g, ax, ay, az);
  });

  // 4. Sculpted Head, Facial Features, Ears & Hair / Steppe Crown (`y = 83..97` or `83..99`)
  bone('head', 'neck_0', [0, 84, 0], [25, 24, 25], [12, 2, 12], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, 84, 0], [ax, ay, az]);
    // Upper cranium & cheekbones (`y = 84..95, x = -5..5, z = -5..5`)
    w.ellipsoid(0, 90, 0, 5.8, 6.2, 5.8, skin);
    w.box(-4, 83, -4, 4, 86, 3, skinShade);
    // Sculpted nose bridge (`z = 5..6, y = 87..90`) & Option B recessed micro-voxel eyes
    w.box(-1, 87, 5, 1, 90, 6, skin);
    const eyeProfile = RACE_EYE_PROFILES[id];
    for (const s of [-1, 1]) {
      sculptOptionBEyeFront(w, {
        xInner: s * 2,
        xOuter: s * 4,
        eyeY: 89,
        faceZ: 5,
        irisHex: eyeProfile?.irisHex ?? eyeHex,
        eyelidHex: eyeProfile?.eyelidHex ?? (isNomad ? 0xb57b52 : 0xd19874),
        browColor: hair,
        pupilShape: eyeProfile?.pupilShape ?? 'Round',
        nocturnal: Boolean(eyeProfile?.nocturnal),
      });
      // Sculpted human ears (`x = +/- 6`)
      w.box(s * 6, 87, -1, s * 6, 90, 1, skinShade);
    }

    if (isNomad) {
      // Steppe Nomad Fur-Trimmed Leather & Brass Circlet Cap (`y = 92..99`) + Braided Side Locks!
      w.ellipsoid(0, 94, -0.5, 6.8, 3.2, 6.8, P.wolfFur);
      w.box(-6, 92, -6, 6, 94, 6, P.leather);
      w.box(-2, 92, 6, 2, 95, 7, P.bronze, MAT_METAL);
      w.ellipsoid(0, 96.5, -0.5, 5.2, 3.2, 5.2, P.steppeOchre);
      w.box(-1, 98, -1, 1, 99, 0, P.bronze, MAT_METAL);
      // Twin dark braided hair locks framing temples & back
      w.box(-6, 84, -6, 6, 92, -5, hair);
      for (const s of [-1, 1]) {
        w.strand([[s * 5, 91, -2], [s * 6, 84, -2]], hair, 1);
      }
    } else {
      // Morningstar Layered Chestnut Hair & Adventurer Half-Topknot (`y = 92..97`)
      w.ellipsoid(0, 93, -0.5, 6.4, 4.2, 6.4, hair);
      w.box(-6, 85, -6, 6, 93, -4, hair);
      for (const s of [-1, 1]) {
        w.box(s * 5, 88, -3, s * 6, 93, 3, hair);
      }
      //Swept side-parted fringe & neat rear adventurer topknot tied with gold band (`y = 95..97`)
      w.box(-4, 92, 5, 1, 94, 6, hair);
      w.box(-2, 94, -7, 2, 97, -4, hair);
      w.box(-1, 94, -5, 1, 95, -4, P.gold, MAT_METAL);
    }
    pruneToMainComponent(g, ax, ay, az);
  });

  // 5. Articulated Lower Jaw & Chin (`y = 82..86, z = 0..6` — touches `head` cleanly at `y = 83..85`)
  bone('jaw', 'head', [0, 84, 2], [15, 11, 15], [7, 4, 4], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, 84, 2], [ax, ay, az]);
    w.box(-3, 83, 0, 3, 85, 5, skin);
    w.box(-2, 82, 2, 2, 83, 5, skinShade);
    w.box(-1, 85, 5, 1, 85, 6, skinShade); // lower lip
    pruneToMainComponent(g, ax, ay, az);
  });

  // 6-9. Left & Right Upper Arms + Forearms/Bracers/Hands
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 12;

    bone(`arm_${side}_upper`, 'torso', [shX, 75, 0], [17, 22, 17], [8, 17, 8], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [shX, 75, 0], [ax, ay, az]);
      const xIn = Math.min(s * 11, s * 15);
      const xOut = Math.max(s * 11, s * 15);
      // Layered pauldron / shearling shoulder cap (`y = 72..77`) + rounded bicep sleeve (`y = 62..73`)
      w.ellipsoid(s * 13.5, 74.5, 0, 3.6, 3.2, 3.8, isNomad ? coatSub : coatMain);
      w.box(xIn, 72, -3, xOut, 77, 3, isNomad ? coatSub : coatMain);
      w.box(xIn, 74, -3, xOut + s, 76, 3, isNomad ? P.wolfFur : trimMetal, isNomad ? 1 : MAT_METAL);
      w.ellipsoid(s * 13.5, 67, 0, 2.8, 5.8, 3.0, coatMain);
      w.box(Math.min(s * 12, s * 15), 62, -2, Math.max(s * 12, s * 15), 72, 2, coatMain);
      pruneToMainComponent(g, ax, ay, az);
    });

    bone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 14, 62, 0], [17, 25, 17], [8, 20, 8], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [s * 14, 62, 0], [ax, ay, az]);
      const x0 = Math.min(s * 12, s * 16);
      const x1 = Math.max(s * 12, s * 16);
      // Rounded forearm leather vambrace / buckled adventurer bracer (`y = 50..62`)
      w.ellipsoid(s * 14, 56, 0.5, 2.7, 6.2, 3.0, isNomad ? P.leather : P.darkLeather);
      w.box(x0, 50, -2, x1, 62, 2, isNomad ? P.leather : P.darkLeather);
      for (const by of [52, 57]) {
        w.box(x0, by, -3, x1, by, 3, trimMetal, MAT_METAL);
      }
      if (isNomad) w.box(x0, 60, -3, x1, 62, 3, P.creamFur);
      // Sculpted human hand, knuckles & articulated thumb (`y = 44..49`)
      w.box(Math.min(s * 13, s * 16), 45, -2, Math.max(s * 13, s * 16), 49, 2, skin);
      for (const fz of [-2, 0, 2]) {
        w.box(Math.min(s * 13, s * 15), 44, fz, Math.max(s * 13, s * 15), 45, fz, skinShade);
      }
      w.box(Math.min(s * 12, s * 13), 46, 2, Math.max(s * 12, s * 13), 48, 3, skinShade);
      pruneToMainComponent(g, ax, ay, az);
    });
  }

  // 10-15. Left & Right Thighs, Shins/Boot-Shafts & Grounded Boots in Natural Ready Stance (`y = 0..48`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 5;
    const stepZ = s < 0 ? 2 : -2; // Left leg slightly forward (+2), right leg braced back (-2)

    bone(`leg_${side}_upper`, 'pelvis', [hipX, 47, stepZ], [15, 28, 19], [7, 23, 9], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [hipX, 47, stepZ], [ax, ay, az]);
      const x0 = s < 0 ? -8 : 2;
      const x1 = s < 0 ? -2 : 8;
      w.ellipsoid(hipX, 37, stepZ, 3.8, 10.2, 4.0, trouser);
      w.box(x0, 27, stepZ - 3, x1, 47, stepZ + 3, trouser);
      // Sculpted leather knee pad & thigh strap (`y = 27..32`)
      w.ellipsoid(hipX, 29.5, stepZ + 2, 3.0, 2.8, 2.5, boot);
      w.box(x0, 38, stepZ - 3, x1, 39, stepZ + 3, P.darkLeather);
      pruneToMainComponent(g, ax, ay, az);
    });

    bone(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 27, stepZ], [15, 26, 19], [7, 22, 9], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [hipX, 27, stepZ], [ax, ay, az]);
      const x0 = s < 0 ? -8 : 2;
      const x1 = s < 0 ? -2 : 8;
      // Upper calf (`y = 19..27`) + folded leather boot cuff & shaft (`y = 7..19`)
      w.ellipsoid(hipX, 23, stepZ - 0.5, 3.5, 4.5, 3.8, trouser);
      w.box(x0, 19, stepZ - 3, x1, 27, stepZ + 3, trouser);
      w.box(x0 - (s < 0 ? 1 : 0), 17, stepZ - 4, x1 + (s > 0 ? 1 : 0), 20, stepZ + 4, isNomad ? coatSub : boot);
      w.ellipsoid(hipX, 12, stepZ, 3.5, 5.8, 3.8, boot);
      w.box(x0, 7, stepZ - 3, x1, 17, stepZ + 3, boot);
      for (const by of [10, 15]) {
        w.box(x0, by, stepZ + 3, x1, by, stepZ + 4, trimMetal, MAT_METAL);
      }
      pruneToMainComponent(g, ax, ay, az);
    });

    bone(`foot_${side}`, `leg_${side}_lower`, [hipX, 7, stepZ], [15, 13, 25], [7, 8, 10], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [hipX, 7, stepZ], [ax, ay, az]);
      const x0 = s < 0 ? -8 : 2;
      const x1 = s < 0 ? -2 : 8;
      // Boot ankle, elongated vamp, heel & sole grounded strictly at `y = 0`!
      w.box(x0, 2, stepZ - 5, x1, 7, stepZ + 4, boot);
      w.box(x0, 2, stepZ + 4, x1, 5, stepZ + 9, boot);
      w.box(x0, 0, stepZ - 5, x1, 1, stepZ + 9, P.darkBasalt);
      if (isNomad) {
        // Traditional upturned steppe riding-boot toe tip (`z = stepZ + 10, y = 2..3`)
        w.box(x0 + 1, 1, stepZ + 9, x1 - 1, 3, stepZ + 11, boot);
      }
      pruneToMainComponent(g, ax, ay, az);
    });
  }

  return complete();
}

/* ============================================================================
 * Registry of the 14 Part 1 Builders & Measured Tight Spans
 * ========================================================================== */

export const RACES_CLASSES_PART1_CONFIGS = {
  // 12 Class Shrines (`vs = 0.007m`)
  c2_rc_class_bastion_paladin: { vs: VS_SHRINE, span: [77, 137, 58], build: buildShrineBastionPaladin },
  c2_rc_class_frost_barbarian: { vs: VS_SHRINE, span: [85, 147, 61], build: buildShrineFrostBarbarian },
  c2_rc_class_anvil_fighter:   { vs: VS_SHRINE, span: [79, 143, 58], build: buildShrineAnvilFighter },
  c2_rc_class_bough_ranger:    { vs: VS_SHRINE, span: [73, 147, 57], build: buildShrineBoughRanger },
  c2_rc_class_shadow_rogue:    { vs: VS_SHRINE, span: [79, 124, 60], build: buildShrineShadowRogue },
  c2_rc_class_dawn_cleric:     { vs: VS_SHRINE, span: [77, 137, 58], build: buildShrineDawnCleric },
  c2_rc_class_mistfen_druid:   { vs: VS_SHRINE, span: [81, 148, 61], build: buildShrineMistfenDruid },
  c2_rc_class_astral_wizard:   { vs: VS_SHRINE, span: [79, 145, 60], build: buildShrineAstralWizard },
  c2_rc_class_cinder_sorcerer: { vs: VS_SHRINE, span: [77, 132, 58], build: buildShrineCinderSorcerer },
  c2_rc_class_abyssal_warlock: { vs: VS_SHRINE, span: [79, 135, 60], build: buildShrineAbyssalWarlock },
  c2_rc_class_luthier_bard:    { vs: VS_SHRINE, span: [81, 141, 60], build: buildShrineLuthierBard },
  c2_rc_class_monastic_monk:   { vs: VS_SHRINE, span: [74, 121, 73], build: buildShrineMonasticMonk },

  // 2 Articulated Biped Human Race Sculpts (`vs = 0.018m`, 16 bones)
  c2_rc_race_morningstar_human: {
    vs: VS_BIPED,
    span: [35, 98, 24],
    build: (id, ctx) => buildHumanBipedRig(id, ctx, 'morningstar'),
    eyeProfile: RACE_EYE_PROFILES.c2_rc_race_morningstar_human,
    eyeSockets: buildRaceEyeSockets({
      eyeProfile: RACE_EYE_PROFILES.c2_rc_race_morningstar_human,
      voxelSize: VS_BIPED,
      headY: 84,
      leftMin: [-4, 88, 3],
      leftMax: [-2, 91, 5],
      rightMin: [2, 88, 3],
      rightMax: [4, 91, 5],
    }),
  },
  c2_rc_race_steppe_nomad_human: {
    vs: VS_BIPED,
    span: [35, 100, 25],
    build: (id, ctx) => buildHumanBipedRig(id, ctx, 'steppe_nomad'),
    eyeProfile: RACE_EYE_PROFILES.c2_rc_race_steppe_nomad_human,
    eyeSockets: buildRaceEyeSockets({
      eyeProfile: RACE_EYE_PROFILES.c2_rc_race_steppe_nomad_human,
      voxelSize: VS_BIPED,
      headY: 84,
      leftMin: [-4, 88, 3],
      leftMax: [-2, 91, 5],
      rightMin: [2, 88, 3],
      rightMax: [4, 91, 5],
    }),
  },
};

export function upgradeRacesClassesPart1Entry(entry) {
  const cfg = RACES_CLASSES_PART1_CONFIGS[entry.id];
  if (!cfg) return entry;
  const overrides = cfg.eyeProfile && cfg.eyeSockets
    ? { eyeProfile: cfg.eyeProfile, eyeSockets: cfg.eyeSockets }
    : {};
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
