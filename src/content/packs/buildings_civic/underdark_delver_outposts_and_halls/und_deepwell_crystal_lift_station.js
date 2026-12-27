/**
 * @file src/content/packs/buildings_civic/underdark_delver_outposts_and_halls/und_deepwell_crystal_lift_station.js
 * Deepwell Crystal-Lift Station (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (exact 7.00m W x 7.20m H x 6.00m D -> X=[4..143], Y=[0..143], Z=[4..123]):
 * - Stepped pale salt-karst limestone terrace deck and dry iron-curbed shaft pit (zero static water)
 * - Left-wing coursed karst-limestone winch & ticket operator house with copper-slate roof,
 *   glowing amber shuttered booth window, and external crystal power conduit into the hoist drum
 * - Soaring forged-iron A-frame lattice headframe tower braced with riveted X-struts & catwalk
 * - Overhead twin interlocking spoked brass gear/sheave wheels with flanged axle and rain hood
 * - Iron-latticed passenger lift cage seated at the boarding deck with honest unobstructed
 *   1.50m W x 1.95m H boarding entry, tethered via taut 2x2 vertical iron chains to the sheave wheel
 * - Luminous aqua crystal signal beacons (emissive_rune + glass) flanking entry & crowning exact 7.20m
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawCornerQuoins,
  drawCrystalSpire,
  drawLine6,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  finishOutpostHandle,
  hash2,
  pinFootprintBounds,
} from './underdark_delver_helpers.js';

export const entryId = 'und_deepwell_crystal_lift_station';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const CANONICAL_SUB_BIOME_ID = 'deepwell_salt_karst_darkriver';
export const ATLAS_BELT_ID = 'deepwell_karst';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox unobstructed lift entry (x = 74..103)
export const DOOR_CLEAR_HEIGHT_M = 1.95; // 39 vox unobstructed (y = 9..47)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

// Exact LOD0/LOD1 even-odd bounds:
// X: [4..143] (140 = 7.00m), Y: [0..143] (144 = 7.20m), Z: [4..123] (120 = 6.00m)
const DIM_X = 148;
const DIM_Y = 148;
const DIM_Z = 128;
const X_MIN = 4;
const X_MAX = 143;
const Z_MIN = 4;
const Z_MAX = 123;
const Y_MAX = 143;
const CX = 74;
const CZ = 64;

/**
 * Draw a large spoked brass gear/sheave wheel oriented in the XY plane (normal along Z)
 * with teeth, flanged hub, and 8 strictly 6-connected radial iron spokes.
 */
function drawBrassSheaveWheelZ(g, wx, wy, wz, outerR, innerR, teeth, brassFn, ironFn, forgedFn, thickness = 3) {
  const z0 = wz - Math.floor(thickness * 0.5);
  const z1 = z0 + thickness - 1;
  const maxR = outerR + 2.4;
  for (let dy = -Math.ceil(maxR); dy <= Math.ceil(maxR); dy += 1) {
    for (let dx = -Math.ceil(maxR); dx <= Math.ceil(maxR); dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const inRim = dist >= innerR && dist <= outerR;
      const inTooth = dist > outerR && dist <= maxR && Math.cos(ang * teeth) > 0.25;
      const inHub = dist <= 3.8;
      if (inRim || inTooth) {
        fillBox(g, wx + dx, wy + dy, z0, wx + dx, wy + dy, z1, brassFn, 'brass');
        // Recessed forged groove center
        if (dist >= innerR + 1.0 && dist <= outerR - 1.0) {
          fillBox(g, wx + dx, wy + dy, wz, wx + dx, wy + dy, wz, forgedFn, 'forged_metal');
        }
      } else if (inHub) {
        fillBox(g, wx + dx, wy + dy, z0 - 1, wx + dx, wy + dy, z1 + 1, dist < 2.2 ? ironFn : forgedFn, dist < 2.2 ? 'iron' : 'forged_metal');
      }
    }
  }
  // 8 thick 6-connected radial spokes tying hub solidly to rim
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const tx = Math.round(wx + Math.cos(a) * (innerR + 0.5));
    const ty = Math.round(wy + Math.sin(a) * (innerR + 0.5));
    drawLine6(g, wx, wy, wz, tx, ty, wz, ironFn, 'iron', 0.95);
  }
}

/**
 * Draw a glowing aqua crystal signal beacon pylon grounded at baseY.
 */
function drawAquaBeaconPylon(g, px, baseY, pz, pedestalH, crystalH, karstFn, ironFn, brassFn, aquaGlass, maxY) {
  fillBox(g, px - 4, baseY, pz - 4, px + 4, baseY + 3, pz + 4, karstFn, 'ashlar');
  fillBox(g, px - 3, baseY + 4, pz - 3, px + 3, baseY + pedestalH, pz + 3, ironFn, 'iron');
  fillBox(g, px - 4, baseY + pedestalH - 1, pz - 4, px + 4, baseY + pedestalH + 1, pz + 4, brassFn, 'brass');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    drawLine6(g, px + ox, baseY + pedestalH + 1, pz + oz, px + ox, baseY + pedestalH + 7, pz + oz, ironFn, 'iron', 0.65);
  }
  drawCrystalSpire(g, px, baseY + pedestalH + 1, pz, crystalH, 2.8, aquaGlass, 0x1ca8b8, 0x76f0ec, maxY, 'forged_metal', ironFn);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Pale Salt-Karst Limestone, Forged Iron, Spoked Brass & Luminous Aqua Crystal palette
  const karstXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8b8e8c,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x4b4f52,
    variation: 0.06,
    seed: 5101,
  });
  const karstXY = (x, y, z) => {
    const b = dressedBlockColor(x, y, z, {
      baseHex: 0x939794,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x52565a,
      variation: 0.06,
      seed: 5113,
    });
    const saltStreak = Math.sin(x * 0.25) > 0.72 && y > 18 ? 0.16 : 0;
    return saltStreak > 0 ? lerpColorHex(b, 0xcad0ce, saltStreak) : b;
  };
  const karstZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x858988,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x484c50,
    variation: 0.06,
    seed: 5119,
  });
  const calciteCrust = (x, y, z) => lerpColorHex(0xb8c0be, 0xdae0de, hash2(x >> 2, z >> 2, 5131));
  const timberXZ = paint('timber', 0x5c422c, { plane: 'xz', plankW: 4, plankLen: 14, variance: 0.06 });
  const endgrainFn = (x, y, z) => lerpColorHex(0x7c5c3e, 0xa8825a, hash2(x >> 1, y >> 1, 5147));
  const copperSlate = (x, y, z) => {
    const course = Math.floor((y + x) / 4);
    const col = Math.floor(z / 6);
    const h = hash2(col, course, 5153);
    const base = h < 0.36 ? 0x35585e : h < 0.74 ? 0x447176 : 0x2c484c;
    return shadeColorHex(base, course % 2 === 0 ? 0.92 : 1.07);
  };
  const brassFn = (x, y, z) => lerpColorHex(0xa87628, 0xe8be5e, Math.sin((x + y + z) * 0.18) * 0.5 + 0.5);
  const forgedFn = paint('metal', 0x3c434f, { variance: 0.04 });
  const ironFn = paint('metal', 0x1e2228, { variance: 0.04 });
  const aquaGlass = (x, y, z) => lerpColorHex(0x3a9eb4, 0x86e0e8, 0.45 + 0.3 * Math.sin(y * 0.3 + (x + z) * 0.18));
  const aquaGlow = (x, y, z) => {
    const w = Math.sin(x * 0.3 + y * 0.34 + z * 0.28) * 0.5 + 0.5;
    return w > 0.65 ? 0x80f0ea : w > 0.3 ? 0x34ced6 : 0x1a8ea8;
  };
  const amberGlass = (x, y) => lerpColorHex(0xd69644, 0xeec878, 0.5 + 0.25 * Math.sin(y * 0.3 + x * 0.2));
  const amberGlow = (x, y, z) => {
    const w = Math.sin(x * 0.3 + y * 0.32 + z * 0.24) * 0.5 + 0.5;
    return w > 0.65 ? 0xeeb848 : 0xdc7820;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Pale Salt-Karst Limestone Terrace & Boarding Deck (y = 0..8)
  // ---------------------------------------------------------------------------
  for (let z = Z_MIN; z <= Z_MAX; z += 1) {
    for (let x = X_MIN; x <= X_MAX; x += 1) {
      const ex = Math.min(x - X_MIN, X_MAX - x);
      const ez = Math.min(z - Z_MIN, Z_MAX - z);
      if (ex < 10 && ez < 10 && ex + ez < 10) continue;
      const isCrust = ex < 6 || ez < 6;
      g.set(x, 0, z, isCrust ? calciteCrust(x, 0, z) : karstXZ(x, 0, z), isCrust ? 'plaster' : 'stone');
      // Stepped outer calcite curb creates a crisp continuous architectural shadow line
      if (ex >= 2 && ez >= 2) {
        g.set(x, 1, z, isCrust ? calciteCrust(x, 1, z) : karstXZ(x, 1, z), isCrust ? 'plaster' : 'stone');
      }
    }
  }
  pinFootprintBounds(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, karstXZ, 'stone');

  const deckY = 8;
  const shaftCX = 89;
  const shaftCZ = 62;
  // Main raised stepped boarding deck under house + headframe tower
  fillBox(g, 14, 2, 18, 130, deckY, 102, karstXY, 'ashlar');
  fillBox(g, 14, deckY, 18, 130, deckY, 102, karstXZ, 'stone');
  // Recessed mortar seam/step channels along outer boarding deck cornice
  fillBox(g, 13, 2, 17, 131, 3, 103, calciteCrust, 'plaster');
  fillBox(g, 13, deckY - 1, 17, 131, deckY - 1, 103, brassFn, 'brass');
  g.clearBox(15, 2, 19, 129, 3, 101);
  // Restore deck interior base cleanly above y=2
  fillBox(g, 14, 2, 18, 130, deckY - 2, 102, karstXY, 'ashlar');
  // Broad front boarding steps leading straight up to passenger lift entry (x = 70..107)
  for (let s = 0; s < 3; s += 1) {
    const sy = 2 + s * 2;
    const szMax = 114 - s * 4;
    fillBox(g, 66, 2, 102, 112, sy, szMax, karstXZ, 'ashlar');
    fillBox(g, 66, sy, szMax - 1, 112, sy, szMax, brassFn, 'brass');
  }
  // Dry iron-curbed vertical shaft recess collar (NO static water!)
  g.clearBox(shaftCX - 17, 3, shaftCZ - 17, shaftCX + 17, deckY, shaftCZ + 17);
  fillBox(g, shaftCX - 18, 2, shaftCZ - 18, shaftCX + 18, 3, shaftCZ + 18, ironFn, 'iron');
  // Lift boarding deck bridge floor flush at y = 8..9 (supported cleanly on iron floor girders)
  fillBox(g, shaftCX - 16, 4, shaftCZ - 16, shaftCX + 16, deckY, shaftCZ + 16, timberXZ, 'timber');
  fillBox(g, shaftCX - 16, deckY - 2, shaftCZ - 16, shaftCX + 16, deckY - 1, shaftCZ + 16, forgedFn, 'forged_metal');
  // Riveted iron shaft curb trim & luminous aqua boarding threshold strip (+Z)
  fillBox(g, shaftCX - 19, deckY, shaftCZ - 19, shaftCX + 19, deckY, shaftCZ - 17, ironFn, 'iron');
  fillBox(g, shaftCX - 19, deckY, shaftCZ + 17, shaftCX + 19, deckY, shaftCZ + 19, ironFn, 'iron');
  fillBox(g, shaftCX - 14, deckY, shaftCZ + 18, shaftCX + 14, deckY, shaftCZ + 19, aquaGlow, 'emissive_rune');

  // Calcite mineral stalagmite clusters accenting terrace corners
  for (const [sx, sz, sh] of [[12, 112, 12], [134, 110, 14], [12, 14, 16], [134, 14, 14]]) {
    fillCylinder(g, sx, sz, 2, 2 + sh, 3.2, calciteCrust, 'plaster');
    fillCylinder(g, sx, sz, 2 + sh, 5 + sh, 1.8, calciteCrust, 'plaster');
    fillCylinder(g, sx + (sx < 74 ? 5 : -5), sz, 2, 2 + Math.floor(sh * 0.6), 2.2, karstXY, 'stone');
    fillCylinder(g, sx, sz + (sz < 64 ? 5 : -5), 2, 2 + Math.floor(sh * 0.5), 2.0, calciteCrust, 'plaster');
  }
  // Karst deck buttress pilasters & boarding safety bollards (elevates silhouette & AO)
  for (let x = 22; x <= 122; x += 14) {
    fillBox(g, x - 2, 2, 16, x + 2, deckY - 1, 18, karstXY, 'ashlar');
    fillBox(g, x - 2, deckY, 16, x + 2, deckY, 18, brassFn, 'brass');
    if (x < 64 || x > 114) {
      fillBox(g, x - 2, 2, 102, x + 2, deckY - 1, 104, karstXY, 'ashlar');
      fillBox(g, x - 2, deckY, 102, x + 2, deckY, 104, brassFn, 'brass');
    }
  }
  for (const bx of [68, 110]) {
    fillBox(g, bx - 1, deckY + 1, 98, bx + 1, deckY + 9, 100, ironFn, 'iron');
    fillBox(g, bx - 2, deckY + 10, 97, bx + 2, deckY + 11, 101, brassFn, 'brass');
  }
  // Storytelling props on East/West terrace: spare riveted brass hoist-cable spool & dry tool crates
  fillBox(g, 118, deckY + 1, 48, 128, deckY + 11, 58, endgrainFn, 'endgrain');
  fillBox(g, 118, deckY + 1, 48, 128, deckY + 2, 58, ironFn, 'iron');
  fillBox(g, 118, deckY + 10, 48, 128, deckY + 11, 58, ironFn, 'iron');
  fillBox(g, 120, deckY + 12, 50, 126, deckY + 18, 56, endgrainFn, 'endgrain');
  fillBox(g, 120, deckY + 17, 50, 126, deckY + 18, 56, ironFn, 'iron');
  // Spare brass cable reel seated cleanly in iron A-cradle on boarding deck
  fillBox(g, 118, deckY + 1, 66, 128, deckY + 3, 78, ironFn, 'iron');
  fillCylinder(g, 123, 72, deckY + 4, deckY + 11, 4.5, brassFn, 'brass');
  fillCylinder(g, 123, 72, deckY + 4, deckY + 5, 5.2, ironFn, 'iron');
  fillCylinder(g, 123, 72, deckY + 10, deckY + 11, 5.2, ironFn, 'iron');
  // Low forged-iron safety railing along rear & side deck edges (raises AO & realism)
  for (let x = 18; x <= 126; x += 6) {
    fillBox(g, x, deckY + 1, 19, x + 1, deckY + 7, 20, ironFn, 'iron');
  }
  fillBox(g, 18, deckY + 7, 19, 127, deckY + 8, 20, brassFn, 'brass');
  for (let z = 22; z <= 96; z += 8) {
    fillBox(g, 128, deckY + 1, z, 129, deckY + 7, z + 1, ironFn, 'iron');
  }
  fillBox(g, 128, deckY + 7, 20, 129, deckY + 8, 98, brassFn, 'brass');
  // Recessed stone boarding-apron curb ribs for dramatic ground contact AO
  for (let x = 18; x <= 126; x += 12) {
    fillBox(g, x, 2, 14, x + 2, 7, 17, karstXY, 'ashlar');
  }
  for (let z = 26; z <= 96; z += 12) {
    fillBox(g, 131, 2, z, 134, 7, z + 2, karstZY, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Left-Wing Karst-Limestone Winch & Ticket Station House (x = 18..56)
  // ---------------------------------------------------------------------------
  const hx0 = 18;
  const hx1 = 56;
  const hz0 = 24;
  const hz1 = 92;
  const hTopY = 58;
  // Exterior shell walls
  fillBox(g, hx0, deckY + 1, hz0, hx1, hTopY, hz0 + 3, karstXY, 'ashlar');
  fillBox(g, hx0, deckY + 1, hz1 - 3, hx1, hTopY, hz1, karstXY, 'ashlar');
  fillBox(g, hx0, deckY + 1, hz0, hx0 + 3, hTopY, hz1, karstZY, 'ashlar');
  fillBox(g, hx1 - 3, deckY + 1, hz0, hx1, hTopY, hz1, karstZY, 'ashlar');
  // Mid-height riveted brass/iron stringcourse & dressed pilasters
  fillBox(g, hx0 - 1, 18, hz0 - 1, hx1 + 1, 20, hz1 + 1, forgedFn, 'forged_metal');
  g.clearBox(hx0 + 3, 18, hz0 + 3, hx1 - 3, 20, hz1 - 3);
  fillBox(g, hx0 - 1, 43, hz0 - 1, hx1 + 1, 45, hz1 + 1, brassFn, 'brass');
  g.clearBox(hx0 + 3, 43, hz0 + 3, hx1 - 3, 45, hz1 - 3);
  for (const bz of [32, 56, 82]) {
    fillBox(g, hx0 - 3, deckY + 1, bz - 2, hx0 - 1, hTopY - 2, bz + 2, calciteCrust, 'plaster');
    fillBox(g, hx0 - 3, 43, bz - 3, hx0 - 1, 46, bz + 3, ironFn, 'iron');
  }
  // Brass cornice band & corner quoins
  fillBox(g, hx0 - 1, hTopY - 2, hz0 - 1, hx1 + 1, hTopY, hz1 + 1, brassFn, 'brass');
  g.clearBox(hx0 + 3, hTopY - 2, hz0 + 3, hx1 - 3, hTopY, hz1 - 3);
  drawCornerQuoins(g, hx0 - 1, hz0 - 1, 1, 1, deckY + 1, hTopY - 3, calciteCrust, 'plaster');
  drawCornerQuoins(g, hx0 - 1, hz1 + 1, 1, -1, deckY + 1, hTopY - 3, calciteCrust, 'plaster');

  // Ticket booth front shuttered window & operator warm hearth windows
  const winOpts = {
    frameFn: ironFn,
    sillFn: calciteCrust,
    glassFn: amberGlass,
    glowFn: amberGlow,
    sillMat: 'plaster',
    frameMat: 'iron',
    arched: true,
    depth: 3,
    trimCol: brassFn,
    trimMat: 'brass',
  };
  drawWindowZ(g, 28, 46, 22, 38, hz1, 1, { ...winOpts, arched: false });
  drawWindowX(g, 36, 50, 22, 38, hx0, -1, winOpts);
  drawWindowX(g, 62, 76, 22, 38, hx0, -1, winOpts);
  drawWindowZ(g, 28, 46, 22, 38, hz0, -1, winOpts);
  // Front riveted brass lift depth-gauge dial & karst bench ledge beside ticket window
  fillBox(g, 20, 47, hz1, 54, 49, hz1 + 2, ironFn, 'iron');
  fillBox(g, 22, 48, hz1 + 2, 24, 54, hz1 + 3, brassFn, 'brass');
  fillBox(g, 23, 50, hz1 + 3, 23, 52, hz1 + 3, aquaGlow, 'emissive_rune');
  fillBox(g, 28, 12, hz1 + 1, 46, 14, hz1 + 5, endgrainFn, 'endgrain');
  fillBox(g, 29, 9, hz1 + 2, 31, 11, hz1 + 4, ironFn, 'iron');
  fillBox(g, 43, 9, hz1 + 2, 45, 11, hz1 + 4, ironFn, 'iron');
  // Sloped lean-to verdigris copper-slate roof on winch house rising toward headframe
  for (let x = hx0 - 4; x <= hx1 + 2; x += 1) {
    const t = clamp((x - (hx0 - 4)) / (hx1 + 2 - (hx0 - 4)), 0, 1);
    const ry = Math.round(hTopY + t * 14);
    fillBox(g, x, ry, hz0 - 4, x, ry + 3, hz1 + 4, copperSlate, 'tile');
    // Standing-seam brass roof ribs every 8 vox along Z for crisp roof-angle texture & AO
    for (let z = hz0; z <= hz1; z += 8) {
      fillBox(g, x, ry + 4, z, x, ry + 4, z + 1, brassFn, 'brass');
    }
    // Brass roof edge trim
    fillBox(g, x, ry + 1, hz1 + 3, x, ry + 3, hz1 + 4, brassFn, 'brass');
    fillBox(g, x, ry + 1, hz0 - 4, x, ry + 3, hz0 - 3, brassFn, 'brass');
    // Close front/rear gable triangle cleanly under slope
    if (x >= hx0 && x <= hx1) {
      fillBox(g, x, hTopY, hz0, x, ry, hz0 + 3, karstXY, 'ashlar');
      fillBox(g, x, hTopY, hz1 - 3, x, ry, hz1, karstXY, 'ashlar');
    }
  }
  // Exposed timber rafters under West eave
  for (let z = hz0 + 2; z <= hz1 - 2; z += 8) {
    fillBox(g, hx0 - 4, hTopY - 2, z, hx0, hTopY - 1, z + 1, endgrainFn, 'endgrain');
  }
  // Winch-house power conduit crystal coil on roof linking directly into headframe axle!
  fillBox(g, 42, 64, shaftCZ - 5, 50, 72, shaftCZ + 5, ironFn, 'iron');
  drawCrystalSpire(g, 46, 72, shaftCZ, 16, 3.0, aquaGlass, 0x1eaab8, 0x7ef2ee, Y_MAX, 'forged_metal', ironFn);
  // Heavy iron-banded brass steam/crystal power pipe linking winch coil straight into tower!
  drawBeam6(g, 48, 70, shaftCZ, 69, 70, shaftCZ, brassFn, 'brass', 2, 2, 2);

  // ---------------------------------------------------------------------------
  // 3. Forged-Iron A-Frame Lattice Headframe Tower (y = 8..112)
  // ---------------------------------------------------------------------------
  const towerTopY = 104;
  // Four heavy karst-limestone anchor piers outside the lift shaft corners
  const legBases = [
    [64, 34, 72, 46],
    [114, 34, 106, 46],
    [64, 90, 72, 78],
    [114, 90, 106, 78],
  ];
  for (const [bx, bz, tx, tz] of legBases) {
    fillBox(g, bx - 5, deckY + 1, bz - 5, bx + 5, deckY + 12, bz + 5, karstXY, 'ashlar');
    fillBox(g, bx - 6, deckY + 12, bz - 6, bx + 6, deckY + 14, bz + 6, brassFn, 'brass');
    // Battered heavy forged-iron lattice truss leg climbing to crown deck
    drawBeam6(g, bx, deckY + 14, bz, tx, towerTopY, tz, forgedFn, 'forged_metal', 3, 3, 3);
  }
  // Mid-height riveted structural belt ring & maintenance catwalk deck (y = 66..68)
  fillBox(g, 64, 66, 38, 114, 68, 86, forgedFn, 'forged_metal');
  // Clear central shaft through catwalk so hoist chains & lift yoke read cleanly!
  g.clearBox(73, 66, 47, 105, 68, 77);
  // Catwalk brass perimeter safety handrails
  fillBox(g, 64, 69, 38, 114, 75, 38, ironFn, 'iron');
  fillBox(g, 64, 69, 86, 114, 75, 86, ironFn, 'iron');
  g.clearBox(67, 69, 38, 111, 73, 38);
  g.clearBox(67, 69, 86, 111, 73, 86);
  fillBox(g, 64, 75, 38, 114, 76, 86, brassFn, 'brass');
  g.clearBox(66, 75, 40, 112, 76, 84);
  // Diagonal iron X-bracing struts on East (+X), Rear (-Z), and upper Front (+Z) faces!
  // (Keep front lower face y = 9..52 completely OPEN for lift boarding!)
  drawBeam6(g, 113, 24, 36, 107, 65, 80, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, 113, 24, 88, 107, 65, 44, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, 66, 24, 35, 112, 65, 39, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, 112, 24, 35, 66, 65, 39, ironFn, 'iron', 1, 1, 1);
  // Upper X-braces above catwalk
  drawBeam6(g, 71, 69, 44, 106, 102, 46, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, 106, 69, 44, 71, 102, 46, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, 71, 69, 78, 106, 102, 80, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, 106, 69, 78, 71, 102, 80, ironFn, 'iron', 1, 1, 1);

  // Crown gantry deck framing sheave axle bearings
  fillBox(g, 68, towerTopY, 42, 110, towerTopY + 3, 82, forgedFn, 'forged_metal');
  fillBox(g, 67, towerTopY + 2, 41, 111, towerTopY + 4, 83, brassFn, 'brass');
  g.clearBox(75, towerTopY, 50, 103, towerTopY + 4, 74);

  // Twin vertical iron corner guide rails anchoring boarding cage to crown deck
  fillBox(g, 70, deckY + 1, shaftCZ - 1, 72, towerTopY, shaftCZ + 1, ironFn, 'iron');
  fillBox(g, 105, deckY + 1, shaftCZ - 1, 107, towerTopY, shaftCZ + 1, ironFn, 'iron');

  // ---------------------------------------------------------------------------
  // 4. Iron-Latticed Passenger Lift Cage Seated at Boarding Deck (1.50m Clear Entry!)
  // ---------------------------------------------------------------------------
  const cageX0 = 72;
  const cageX1 = 105; // inner clear opening: x = 74..103 (30 vox = 1.50m >= 1.40m!)
  const cageZ0 = 48;
  const cageZ1 = 76;
  const cageRoofY = 50;
  // Four sturdy 2x2 iron corner stanchions
  for (const [cxC, czC] of [[cageX0, cageZ0], [cageX1 - 1, cageZ0], [cageX0, cageZ1 - 1], [cageX1 - 1, cageZ1 - 1]]) {
    fillBox(g, cxC, deckY + 1, czC, cxC + 1, cageRoofY, czC + 1, ironFn, 'iron');
  }
  // Open wrought-iron lattice side walls (-X & +X) & back lattice (-Z)
  for (let z = cageZ0 + 4; z <= cageZ1 - 4; z += 5) {
    fillBox(g, cageX0, deckY + 1, z, cageX0 + 1, cageRoofY, z, forgedFn, 'forged_metal');
    fillBox(g, cageX1 - 1, deckY + 1, z, cageX1, cageRoofY, z, forgedFn, 'forged_metal');
  }
  for (let x = cageX0 + 4; x <= cageX1 - 4; x += 5) {
    fillBox(g, x, deckY + 1, cageZ0, x, cageRoofY, cageZ0 + 1, forgedFn, 'forged_metal');
  }
  for (const railY of [20, 32, 44]) {
    fillBox(g, cageX0, railY, cageZ0, cageX1, railY + 1, cageZ0 + 1, brassFn, 'brass');
    fillBox(g, cageX0, railY, cageZ0, cageX0 + 1, railY + 1, cageZ1, brassFn, 'brass');
    fillBox(g, cageX1 - 1, railY, cageZ0, cageX1, railY + 1, cageZ1, brassFn, 'brass');
  }
  // Luminous aqua level-indicator destination bar mounted on inside rear wall
  fillBox(g, shaftCX - 6, 36, cageZ0 + 1, shaftCX + 6, 40, cageZ0 + 2, aquaGlow, 'emissive_rune');
  // Riveted arched bronze-and-iron lift roof canopy (y = 49..53) + front glowing aqua station plaque!
  fillBox(g, cageX0 - 1, 49, cageZ0 - 1, cageX1 + 1, 51, cageZ1 + 1, forgedFn, 'forged_metal');
  fillBox(g, cageX0, 52, cageZ0, cageX1, 53, cageZ1, brassFn, 'brass');
  fillBox(g, shaftCX - 11, 50, cageZ1 + 1, shaftCX + 11, 55, cageZ1 + 2, ironFn, 'iron');
  fillBox(g, shaftCX - 9, 51, cageZ1 + 2, shaftCX + 9, 54, cageZ1 + 2, aquaGlow, 'emissive_rune');
  // Dark iron diamond arrow divider on station header plaque
  fillBox(g, shaftCX - 1, 51, cageZ1 + 3, shaftCX + 1, 54, cageZ1 + 3, brassFn, 'brass');
  // Heavy iron triangle bridle yoke rising above lift cage roof
  drawBeam6(g, cageX0 + 4, 53, shaftCZ, shaftCX, 63, shaftCZ, ironFn, 'iron', 1, 1, 2);
  drawBeam6(g, cageX1 - 4, 53, shaftCZ, shaftCX, 63, shaftCZ, ironFn, 'iron', 1, 1, 2);
  fillBox(g, shaftCX - 3, 61, shaftCZ - 2, shaftCX + 3, 64, shaftCZ + 2, brassFn, 'brass');
  // Taut twin 2x2 vertical iron hoist chains rising STRAIGHT UP into overhead sheave wheel!
  fillBox(g, shaftCX - 3, 64, shaftCZ - 1, shaftCX - 2, 114, shaftCZ, ironFn, 'iron');
  fillBox(g, shaftCX + 2, 64, shaftCZ - 1, shaftCX + 3, 114, shaftCZ, ironFn, 'iron');
  // Guarantee unobstructed front boarding entry portal (1.50m x 1.95m!)
  g.clearBox(74, 9, cageZ1 - 6, 103, 47, 114);

  // ---------------------------------------------------------------------------
  // 5. Overhead Twin Interlocking Spoked Brass Gear-Headframe Sheave Wheels
  // ---------------------------------------------------------------------------
  // Bearing A-frame pedestals holding horizontal Z-axis wheel axles
  for (const axZ of [shaftCZ - 6, shaftCZ + 6]) {
    fillBox(g, shaftCX - 4, towerTopY + 3, axZ - 1, shaftCX + 4, 121, axZ + 1, forgedFn, 'forged_metal');
  }
  fillBox(g, shaftCX - 2, 114, shaftCZ - 9, shaftCX + 2, 118, shaftCZ + 9, ironFn, 'iron');
  // Primary huge spoked brass sheave wheel (R = 16, centered above shaft!)
  drawBrassSheaveWheelZ(g, shaftCX, 116, shaftCZ, 16, 12.2, 18, brassFn, ironFn, forgedFn, 4);
  // Secondary interlocking pinion brass gear wheel driving off winch-side (-X)!
  fillBox(g, 66, towerTopY + 3, shaftCZ - 6, 70, 110, shaftCZ + 6, forgedFn, 'forged_metal');
  drawBrassSheaveWheelZ(g, 68, 106, shaftCZ, 10, 6.8, 12, brassFn, ironFn, forgedFn, 4);
  // Tie vertical power shaft down from winch pipe to drive gear
  fillBox(g, 66, 70, shaftCZ - 2, 70, 106, shaftCZ + 2, ironFn, 'iron');

  // Open-front arched iron weather canopy mounted behind wheel plane so full spoked brass wheel gleams!
  for (let dx = -14; dx <= 14; dx += 1) {
    const dy = Math.round(5 * (1 - (dx * dx) / 196));
    fillBox(g, shaftCX + dx, 130 + dy, shaftCZ - 7, shaftCX + dx, 131 + dy, shaftCZ + 3, ironFn, 'iron');
  }
  fillBox(g, shaftCX - 14, 108, shaftCZ - 7, shaftCX - 12, 130, shaftCZ - 4, forgedFn, 'forged_metal');
  fillBox(g, shaftCX + 12, 108, shaftCZ - 7, shaftCX + 14, 130, shaftCZ - 4, forgedFn, 'forged_metal');
  // Crown masthead pedestal & luminous aqua signal beacon spire reaching exact Y_MAX = 143
  fillBox(g, shaftCX - 4, 132, shaftCZ - 4, shaftCX + 4, 134, shaftCZ + 4, brassFn, 'brass');
  drawCrystalSpire(g, shaftCX, 134, shaftCZ, 9, 3.0, aquaGlass, 0x22b8c8, 0x88f4f0, Y_MAX, 'iron', ironFn);
  // Ensure 2x2 even-odd aligned crystal tip hits exact Y_MAX = 143
  fillBox(g, shaftCX - 1, Y_MAX - 1, shaftCZ - 1, shaftCX, Y_MAX, shaftCZ, aquaGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 6. Twin Flanking Aqua Crystal Boarding Signal Beacon Pylons (+Z)
  // ---------------------------------------------------------------------------
  drawAquaBeaconPylon(g, 58, 2, 108, 18, 14, karstXY, ironFn, brassFn, aquaGlass, Y_MAX);
  drawAquaBeaconPylon(g, 118, 2, 108, 18, 14, karstXY, ironFn, brassFn, aquaGlass, Y_MAX);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_karst_terrace`,
      minX: -3.3,
      maxX: 3.3,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_boarding_steps`,
      minX: -0.4,
      maxX: 1.9,
      minZ: 1.9,
      maxZ: 2.5,
      topY: 0.45,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_lift_cage_deck`,
      minX: 0.0,
      maxX: 1.5,
      minZ: -0.8,
      maxZ: 0.6,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_headframe_catwalk`,
      minX: -0.5,
      maxX: 2.0,
      minZ: -1.3,
      maxZ: 1.1,
      topY: 3.45,
      bottomY: 3.3,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'forged_metal',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishOutpostHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '深井晶能升降梯站',
  nameEn: 'Deepwell Crystal-Lift Station',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
